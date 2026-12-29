import "server-only";

import { hasPermission } from "@/shared/auth/permissions";
import { getRenewedSessionToken } from "@/shared/auth/session.server";
import type { CurrentUser } from "@/shared/auth/types";
import { getServerEnv, usesMockAuth } from "@/shared/config/env.server";

import { ApiError, isApiError } from "./api-error";
import { backendDownload, backendRequest, type BackendFile } from "./backend.server";
import { matchBffRule, type BffRule } from "./bff-rules";
import type { Booking, Employee, QuoteRequest, TravelEvent } from "./contract";
import { backendIdentity, type BackendIdentity } from "./identity.server";
import { isSampleRequest, mayUseSamples, withSamples } from "./sample-admin.server";
import { SAMPLE_DATA_HEADER } from "./sample-data";

const NO_STORE = { "Cache-Control": "no-store" };
const MAX_JSON_BYTES = 512 * 1024;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
/** Text ids are slugs and codes; everything else is a number. */
const TEXT_PARAMS = new Set(["slug", "code", "kind", "key"]);

/** Opened in a tab under this app's own address, so nothing that could run a script. */
const VIEWABLE_TYPES = ["application/pdf", "image/jpeg", "image/png"];

const refuse = (status: number, code: string, message: string) => new ApiError({ status, code, message });
const notFound = () => refuse(404, "NOT_FOUND", "Not found");

/** A form or script on another site cannot set this header pair, so it cannot use the session cookie. */
function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || URL.parse(origin)?.host !== host) throw refuse(403, "CROSS_ORIGIN", "Cross-origin request");
}

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > MAX_JSON_BYTES) throw refuse(413, "TOO_LARGE", "Body is too large");
  if (!text) return {};
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw refuse(400, "BAD_JSON", "Body is not JSON");
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw refuse(400, "BAD_JSON", "Body must be an object");
  }
  return value as Record<string, unknown>;
}

async function readUpload(request: Request): Promise<FormData> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES + 4096) {
    throw refuse(413, "TOO_LARGE", "File is too large");
  }
  const file = (await request.formData()).get("file");
  if (!(file instanceof File) || file.size === 0) throw refuse(400, "NO_FILE", "A file is required");
  if (file.size > MAX_UPLOAD_BYTES) throw refuse(413, "TOO_LARGE", "File is too large");
  const form = new FormData();
  form.set("file", file, file.name);
  return form;
}

/** Who the events belong to: the company, or the person for a personal account. */
function eventOwner(identity: BackendIdentity): URLSearchParams {
  return identity.companyId
    ? new URLSearchParams({ companyId: String(identity.companyId) })
    : new URLSearchParams({ ownerUserId: String(identity.userId) });
}

const ownedEvents = new Map<string, { ids: Set<string>; expires: number }>();

/** The backend does not check who reads an event, so ids outside the caller's own list are hidden here. */
async function assertOwnEvent(identity: BackendIdentity, eventId: string, headers: Record<string, string>) {
  const owner = eventOwner(identity);
  const key = owner.toString();
  const known = ownedEvents.get(key);
  if (known && known.expires > Date.now() && known.ids.has(eventId)) return;
  const events = await backendRequest<TravelEvent[]>({ method: "GET", path: "events", query: owner, headers });
  const ids = new Set(events.map((event) => String(event.id)));
  ownedEvents.set(key, { ids, expires: Date.now() + 60_000 });
  if (!ids.has(eventId)) throw notFound();
}

/** The backend answers any quote request by its id, so other companies' requests are hidden here. */
async function assertOwnQuote(identity: BackendIdentity, quoteId: string, headers: Record<string, string>) {
  if (!/^\d{1,18}$/.test(quoteId) || !identity.companyId) throw notFound();
  const quote = await backendRequest<QuoteRequest>({ method: "GET", path: `quote-requests/${quoteId}`, headers });
  if (quote.companyId !== identity.companyId) throw notFound();
}

async function findOwnBooking(
  identity: BackendIdentity,
  code: string,
  phone: string,
  headers: Record<string, string>,
): Promise<Booking> {
  if (!code || !phone) throw refuse(400, "BAD_REQUEST", "Code and phone are required");
  const query = new URLSearchParams({ code, phone });
  const booking = await backendRequest<Booking>({ method: "GET", path: "bookings/lookup", query, headers });
  if (booking.companyId !== identity.companyId) throw notFound();
  return booking;
}

/**
 * Requests are approved by a row of the staff list, not by an account. The
 * company's only account is its owner (ADR 0014), whose row the backend adds at
 * sign-up.
 */
async function ownerEmployeeId(identity: BackendIdentity, headers: Record<string, string>): Promise<number> {
  const size = 100;
  for (let page = 0; page < 50; page += 1) {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    const path = `companies/${identity.companyId}/employees`;
    const staff = await backendRequest<Employee[]>({ method: "GET", path, query, headers });
    const owner = staff.find((item) => item.accessRole === "OWNER");
    if (owner) return owner.id;
    if (staff.length < size) break;
  }
  throw refuse(422, "NO_OWNER", "The company has no owner in its staff list");
}

function buildPath(rule: BffRule, params: Record<string, string>, user: CurrentUser, identity: BackendIdentity) {
  return rule.path
    .split("/")
    .map((part) => {
      if (!part.startsWith(":")) return part;
      const name = part.slice(1);
      const value = params[name];
      if (name === "company" && user.accountType !== "admin" && !rule.anyCompany) {
        if (value !== "me" || !identity.companyId) throw notFound();
        return String(identity.companyId);
      }
      if (TEXT_PARAMS.has(name) ? !/^[\w-]{1,200}$/.test(value) : !/^\d{1,18}$/.test(value)) throw notFound();
      return value;
    })
    .join("/");
}

function fileResponse({ file, type, disposition }: BackendFile, isCached: boolean): Response {
  const mimeType = type.split(";")[0].trim().toLowerCase();
  const isViewable = VIEWABLE_TYPES.includes(mimeType);
  return new Response(file, {
    headers: {
      "Cache-Control": isCached ? "private, max-age=86400" : "private, no-store",
      "Content-Type": isViewable ? mimeType : "application/octet-stream",
      "Content-Disposition": isViewable ? disposition.replace(/^\s*attachment/i, "inline") : disposition,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function forward(request: Request, segments: string[]): Promise<unknown> {
  const session = await getRenewedSessionToken();
  const user = session?.user;
  if (!user) throw refuse(401, "UNAUTHORIZED", "Not signed in");
  if (request.method !== "GET") assertSameOrigin(request);

  const match = matchBffRule(request.method, segments);
  if (!match) throw notFound();
  const { rule, params } = match;
  if (rule.path === "sales/me/demo-approval" && !usesMockAuth()) throw notFound();
  const permission = user.accountType === "admin" ? rule.admin : rule.user;
  if (!permission || !hasPermission(user, permission)) throw refuse(403, "FORBIDDEN", "Not allowed");
  const identity = session.backend
    ? { userId: Number(user.id), companyId: user.organization ? Number(user.organization.id) : null }
    : backendIdentity(user);
  const headers: Record<string, string> = session.backend
    ? { Authorization: `Bearer ${session.backend.accessToken}` }
    : {};
  if (!identity) throw refuse(403, "NO_IDENTITY", "Account is not linked to the backend");

  const path = buildPath(rule, params, user, identity);
  const query = new URL(request.url).searchParams;
  for (const name of ["actorUserId", "ownerUserId", "companyId", "userId"]) query.delete(name);
  if (rule.actorQuery) query.set(rule.actorQuery, String(identity.userId));
  if (params.event) await assertOwnEvent(identity, params.event, headers);
  if (params.quote) await assertOwnQuote(identity, params.quote, headers);

  if (rule.scope === "booking") {
    const booking = await findOwnBooking(
      identity,
      params.code ?? query.get("code") ?? "",
      query.get("phone") ?? "",
      headers,
    );
    if (request.method === "GET") return booking;
    query.delete("phone");
  }
  if (rule.scope === "events" && request.method === "GET") {
    for (const [name, value] of eventOwner(identity)) query.set(name, value);
  }

  let body: Record<string, unknown> | undefined;
  let form: FormData | undefined;
  if (rule.multipart) form = await readUpload(request);
  else if (request.method !== "GET" && request.method !== "DELETE" && !rule.actorQuery) {
    body = await readJsonBody(request);
    if (rule.actorBody) {
      body[rule.actorBody] =
        rule.actorBody === "approverId" ? await ownerEmployeeId(identity, headers) : identity.userId;
    }
    if (rule.scope === "events") {
      body.ownerUserId = identity.userId;
      body.companyId = identity.companyId;
    }
  }

  const useSamples = mayUseSamples(session);
  if (rule.settlement && !(useSamples && isSampleRequest(params))) {
    const key = getServerEnv().BACKEND_SETTLEMENT_KEY;
    if (!key) throw refuse(503, "NO_SETTLEMENT_KEY", "BACKEND_SETTLEMENT_KEY is not set");
    headers["X-Settlement-Key"] = key;
  }
  const send = () =>
    (rule.download ? backendDownload : backendRequest<unknown>)({
      ...{ method: rule.method, path, query, body, form, headers },
    });
  const { data, isSample } = useSamples
    ? await withSamples({ rule, path, params, query, body, user, headers }, send)
    : { data: await send(), isSample: false };
  if (rule.download) return fileResponse(data as BackendFile, rule.download === "cached");
  return isSample ? Response.json(data ?? null, { headers: { ...NO_STORE, [SAMPLE_DATA_HEADER]: "1" } }) : data;
}

/**
 * Browser → this app → backend. The browser never learns the backend address,
 * and who acts for which company comes from the session cookie, never from the request.
 */
export async function handleBffRequest(request: Request, segments: string[]): Promise<Response> {
  try {
    const result = await forward(request, segments);
    return result instanceof Response ? result : Response.json(result ?? null, { headers: NO_STORE });
  } catch (error) {
    if (isApiError(error)) {
      const { status, code, message, fieldErrors, hasServerMessage } = error;
      return Response.json({ code, message, fieldErrors, hasServerMessage }, { status, headers: NO_STORE });
    }
    console.error("BFF request failed", request.method, segments[0], error instanceof Error ? error.name : "unknown");
    return Response.json({ code: "INTERNAL", message: "Internal error" }, { status: 500, headers: NO_STORE });
  }
}
