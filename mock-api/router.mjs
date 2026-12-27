/**
 * Data and endpoints of the stand-in backend, without the HTTP server.
 * `server.mjs` serves them on port 4010; outside production the BFF also asks
 * them for the administrator endpoints the real backend lacks (ADR 0013).
 */
import { adminAuthRoutes } from "./admin-auth.mjs";
import { fail } from "./http.mjs";
import { organizationRoutes } from "./organization.mjs";
import { createSeed } from "./seed.mjs";
import { seedSystem, systemRoutes } from "./system.mjs";
import { seedTourImages } from "./tour-images.mjs";
import { travelRoutes } from "./travel.mjs";
import { seedVerification, verificationRoutes } from "./verification.mjs";
import { extendSeed, workspaceRoutes } from "./workspace.mjs";

/**
 * @typedef {object} MockRequest
 * @property {string} method
 * @property {string} path
 * @property {URLSearchParams} [query]
 * @property {Record<string, unknown>} [body]
 * @property {Buffer} [file]
 * @property {{ headers: Record<string, unknown> }} [request]
 */

export function createMockBackend() {
  const db = createSeed();
  extendSeed(db);
  seedTourImages(db);
  seedVerification(db);
  seedSystem(db);
  const table = Object.entries({
    ...adminAuthRoutes(db),
    ...travelRoutes(db),
    ...organizationRoutes(db),
    ...workspaceRoutes(db),
    ...verificationRoutes(db),
    ...systemRoutes(db),
  }).map(([key, handler]) => {
    const [method, path] = key.split(" ");
    return { method, parts: path.split("/"), handler };
  });

  /** `null` when no endpoint fits. */
  function match(method, path) {
    const segments = path.split("/");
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

  return {
    match,
    /** The first account plays the administrator who is signed in. @param {string} name */
    renameAdmin(name) {
      db.accounts[0].fullName = name;
    },
    /**
     * Answers one request that is already read. Throws a `Problem` when the endpoint refuses.
     * @param {MockRequest} input
     */
    answer({ method, path, query = new URLSearchParams(), body = {}, file, request }) {
      const found = match(method, path) ?? fail(404, "No static resource");
      return found.handler({ ...found.params, query, body, file, request }) ?? null;
    },
  };
}
