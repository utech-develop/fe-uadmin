import "server-only";

import type { JWT } from "next-auth/jwt";

import { getServerEnv } from "@/shared/config/env.server";

import { createMockBackend } from "../../../mock-api/router.mjs";
import { isApiError } from "./api-error";
import { backendRequest, toApiError } from "./backend.server";
import type { BffRule } from "./bff-rules";
import type { AdminOrganization, Company } from "./contract";

/**
 * Invented rows for the administrator screens whose endpoints the real backend
 * lacks (ADR 0013). They live in memory and vanish when the server restarts.
 *
 * Every sample id is moved above `ID_BASE`, so a sample company can never be
 * mistaken for a real one: such an id is answered here and never sent on.
 */
const ID_BASE = 900_000_000;
const ID_FIELDS = new Set(["id", "companyId", "ownerId", "ownerUserId", "actorId", "userId"]);
/** The signed-in administrator plays the first sample account. */
const CALLER_ID = 1;

type Samples = { create: typeof createMockBackend; backend: ReturnType<typeof createMockBackend> };
// On globalThis so changes survive hot reload, until the sample code itself is edited.
const globalForSamples = globalThis as unknown as { __adminSamples?: Samples };
function samples() {
  if (globalForSamples.__adminSamples?.create !== createMockBackend) {
    globalForSamples.__adminSamples = { create: createMockBackend, backend: createMockBackend() };
  }
  return globalForSamples.__adminSamples!.backend;
}

const isSampleId = (value: unknown) => Number(value) >= ID_BASE;

function toPublic(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(toPublic);
  if (typeof value !== "object" || value === null || value instanceof Uint8Array) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      ID_FIELDS.has(key) && typeof item === "number" ? item + ID_BASE : toPublic(item),
    ]),
  );
}

export type SampleRequest = {
  rule: BffRule;
  /** Path under the backend address, with the ids the browser sent. */
  path: string;
  params: Record<string, string>;
  query: URLSearchParams;
  body?: Record<string, unknown>;
  user: JWT["user"];
  headers: Record<string, string>;
};

/** Never in production. Mock sign-in already talks to the stand-in backend, so only real sessions need this. */
export const mayUseSamples = (session: JWT) =>
  Boolean(session.backend) && session.user?.accountType === "admin" && getServerEnv().APP_ENV !== "production";

export const isSampleRequest = (params: Record<string, string>) => Object.values(params).some(isSampleId);

function answer<T>({ rule, path, query, body, user }: Omit<SampleRequest, "params" | "headers">): T {
  const backend = samples();
  if (user) backend.renameAdmin(user.name);
  const ownQuery = new URLSearchParams(query);
  if (rule.actorQuery) ownQuery.set(rule.actorQuery, String(CALLER_ID));
  const ownBody = Object.fromEntries(
    Object.entries(body ?? {}).map(([key, value]) => [
      key,
      ID_FIELDS.has(key) && isSampleId(value) ? Number(value) - ID_BASE : value,
    ]),
  );
  if (rule.actorBody) ownBody[rule.actorBody] = CALLER_ID;
  try {
    return toPublic(
      backend.answer({
        method: rule.method,
        path: path
          .split("/")
          .map((part) => (isSampleId(part) ? String(Number(part) - ID_BASE) : part))
          .join("/"),
        query: ownQuery,
        body: ownBody,
        request: { headers: { "x-settlement-key": "mock-settlement-key" } },
      }),
    ) as T;
  } catch (error) {
    const { status, detail, errors } = error as { status?: number; detail?: string; errors?: unknown };
    if (!status) throw error;
    throw toApiError(status, { detail, errors });
  }
}

const isMissing = (error: unknown) => isApiError(error) && error.status === 404;

let missingUntil = 0;
/** Whether the backend has no list of organisations. Remembered for a minute, as the menu asks on every page. */
async function lacksOrganizations(headers: Record<string, string>): Promise<boolean> {
  if (missingUntil > Date.now()) return true;
  try {
    await backendRequest({
      method: "GET",
      path: "admin/organizations",
      query: new URLSearchParams({ page: "0", size: "1" }),
      headers,
    });
    return false;
  } catch (error) {
    if (!isMissing(error)) throw error;
    missingUntil = Date.now() + 60_000;
    return true;
  }
}

const toOrganization = (company: Company): AdminOrganization => ({
  ...{ id: company.id, name: company.name, taxCode: company.taxCode, logoUrl: company.logoUrl },
  ...{ verifyStatus: company.verifyStatus, status: "ACTIVE", lockReason: null, smsQuota: 0, smsUsed: 0 },
  ...{ createdAt: null, ownerId: null, ownerName: null, ownerPhone: null, members: 0, events: 0 },
});

/**
 * Asks the backend first and falls back to samples when it answers 404 to an
 * `admin/*` endpoint. Real companies waiting for review stay in the lists next to the samples.
 * `isSample` tells the screen to say so.
 */
export async function withSamples(
  request: SampleRequest,
  send: () => Promise<unknown>,
): Promise<{ data: unknown; isSample: boolean }> {
  const { rule, params, query, headers } = request;
  const real = (data: unknown) => ({ data, isSample: false });
  const sample = (data: unknown) => ({ data, isSample: true });
  if (isSampleRequest(params)) return sample(answer(request));
  // The receiver is in the body, not in the path.
  if (rule.path === "system/admin/notifications" && isSampleId(request.body?.userId)) {
    return sample(answer(request));
  }

  if (rule.path === "companies/pending") {
    // Both lists take the same page: the caller reads on until the joined page is short.
    const pending = (await send()) as Company[];
    return (await lacksOrganizations(headers)) ? sample([...pending, ...answer<Company[]>(request)]) : real(pending);
  }
  if (!rule.path.startsWith("admin/")) return real(await send());
  try {
    return real(await send());
  } catch (error) {
    // An id below the base belongs to the backend, so its 404 stands.
    if (!isMissing(error) || Object.keys(params).length) throw error;
  }
  if (rule.path === "admin/organizations" && rule.method === "GET") {
    const pending = await backendRequest<Company[]>({ method: "GET", path: "companies/pending", query, headers });
    return sample([...pending.map(toOrganization), ...answer<AdminOrganization[]>(request)]);
  }
  return sample(answer(request));
}
