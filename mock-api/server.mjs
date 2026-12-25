/**
 * Stand-in for the Ovenote backend, for development only: `pnpm dev:mock`.
 *
 * It answers the endpoints of `src/shared/api/bff-rules.ts` with the shapes,
 * value lists and error format of the real service, and keeps changes in
 * memory until it stops. `workspace.mjs` adds the endpoints the prototype
 * needs and the real one lacks (own tours, bookings, quotes), and
 * `system.mjs` those of the administrator screens; they are proposals. All people and numbers are invented.
 */
import { createServer } from "node:http";

import { Problem } from "./http.mjs";
import { createMockBackend } from "./router.mjs";

const PREFIX = "/api/v1/";
const TITLES = {
  400: "Bad Request",
  404: "Resource not found",
  409: "Data conflict",
  422: "Business rule violation",
};

const backend = createMockBackend();

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks);
}

/** The single file of a multipart body. */
function uploadedFile(buffer, type) {
  const boundary = /boundary=(?:"([^"]+)"|(\S+))/.exec(type).slice(1).find(Boolean);
  const start = buffer.indexOf("\r\n\r\n") + 4;
  const file = buffer.subarray(start, buffer.indexOf(`\r\n--${boundary}`, start));
  // The part header carries the original name; handlers that need it read `file.filename`.
  file.filename = /filename="([^"]*)"/.exec(buffer.subarray(0, start).toString("utf8"))?.[1] ?? "file";
  return file;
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
      const path = url.pathname.startsWith(PREFIX) ? url.pathname.slice(PREFIX.length) : null;
      if (path === null || !backend.match(request.method, path))
        return send(404, { title: TITLES[404], status: 404, detail: "No static resource" });
      const raw = await readBody(request);
      const type = request.headers["content-type"] ?? "";
      const body = type.includes("json") && raw.length ? JSON.parse(raw) : {};
      const file = type.startsWith("multipart/") ? uploadedFile(raw, type) : undefined;
      const answer = backend.answer({
        ...{ method: request.method, path, query: url.searchParams, body, file, request },
      });
      if (answer?.file instanceof Uint8Array) {
        response.writeHead(200, { "Content-Type": answer.type, "Content-Disposition": answer.disposition });
        return response.end(answer.file);
      }
      send(200, answer);
    } catch (error) {
      if (!(error instanceof Problem)) console.error(error);
      const { status = 500, detail, errors } = error;
      send(status, { type: "about:blank", title: TITLES[status] ?? "Server error", status, detail, errors });
    }
  });
  server.listen(port, "127.0.0.1", () => console.log(`Mock API: http://localhost:${port}${PREFIX}`));
  return server;
}
