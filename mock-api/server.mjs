/**
 * Stand-in for the Ovenote backend, for development only: `pnpm dev:mock`.
 *
 * It answers the endpoints of `src/shared/api/bff-rules.ts` with the shapes,
 * value lists and error format of the real service, and keeps changes in
 * memory until it stops. Like the real one it does not list tour drafts or
 * bookings. All people and numbers are invented.
 */
import { createServer } from "node:http";

import { adminAuthRoutes } from "./admin-auth.mjs";
import { Problem } from "./http.mjs";
import { organizationRoutes } from "./organization.mjs";
import { createSeed } from "./seed.mjs";
import { travelRoutes } from "./travel.mjs";

const PREFIX = "/api/v1/";
const TITLES = {
  400: "Bad Request",
  404: "Resource not found",
  409: "Data conflict",
  422: "Business rule violation",
};

const db = createSeed();
const table = Object.entries({ ...adminAuthRoutes(), ...travelRoutes(db), ...organizationRoutes(db) }).map(
  ([key, handler]) => {
    const [method, path] = key.split(" ");
    return { method, parts: path.split("/"), handler };
  },
);

function match(method, segments) {
  for (const { method: wanted, parts, handler } of table) {
    if (wanted !== method || parts.length !== segments.length) continue;
    const params = {};
    const fits = parts.every((part, index) => {
      if (!part.startsWith(":")) return part === segments[index];
      params[part.slice(1)] = decodeURIComponent(segments[index]);
      return true;
    });
    if (fits) return { handler, params };
  }
  return null;
}

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks);
}

/** The single file of a multipart body. */
function uploadedFile(buffer, type) {
  const boundary = /boundary=(?:"([^"]+)"|(\S+))/.exec(type).slice(1).find(Boolean);
  const start = buffer.indexOf("\r\n\r\n") + 4;
  return buffer.subarray(start, buffer.indexOf(`\r\n--${boundary}`, start));
}

export function startMockApi(port) {
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    const send = (status, data) => {
      response.writeHead(status, {
        "Content-Type": status >= 400 ? "application/problem+json" : "application/json; charset=utf-8",
      });
      response.end(JSON.stringify(data));
    };
    try {
      const found = url.pathname.startsWith(PREFIX)
        ? match(request.method, url.pathname.slice(PREFIX.length).split("/"))
        : null;
      if (!found) return send(404, { title: TITLES[404], status: 404, detail: "No static resource" });
      const raw = await readBody(request);
      const type = request.headers["content-type"] ?? "";
      const body = type.includes("json") && raw.length ? JSON.parse(raw) : {};
      const file = type.startsWith("multipart/") ? uploadedFile(raw, type) : undefined;
      send(200, found.handler({ ...found.params, query: url.searchParams, body, file, request }) ?? null);
    } catch (error) {
      if (!(error instanceof Problem)) console.error(error);
      const { status = 500, detail, errors } = error;
      send(status, { type: "about:blank", title: TITLES[status] ?? "Server error", status, detail, errors });
    }
  });
  server.listen(port, "127.0.0.1", () => console.log(`Mock API: http://localhost:${port}${PREFIX}`));
  return server;
}
