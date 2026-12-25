import "server-only";

import type { JWT } from "next-auth/jwt";

import { isApiError } from "@/shared/api/api-error";
import { usesMockAuth } from "@/shared/config/env.server";

import { refreshBackendSession } from "./backend-login.server";
import { isActiveSession, isKnownSession } from "./permissions";

/** Renewing this early means a request that loses the race still has a working access token. */
const RENEW_BEFORE_MS = 5 * 60_000;
/** Requests that left the browser before the new cookie arrived still carry the old refresh token. */
const KEEP_RESULT_MS = 5 * 60_000;

type Renewal = { result: Promise<JWT | null>; until: number };
// On globalThis: the proxy and the route handlers are bundled apart but can share one process.
const globalForRenewals = globalThis as unknown as { __sessionRenewals?: Map<string, Renewal> };
const renewals = (globalForRenewals.__sessionRenewals ??= new Map());

/** One call per refresh token, however many requests ask. `null` when the backend refuses the token. */
function renewOnce(token: JWT, refreshToken: string): Promise<JWT | null> {
  const now = Date.now();
  for (const [key, renewal] of renewals) if (renewal.until <= now) renewals.delete(key);
  const running = renewals.get(refreshToken);
  if (running) return running.result;

  const result = refreshBackendSession(token, refreshToken).catch((error: unknown) => {
    if (isApiError(error) && error.status >= 400 && error.status < 500 && error.status !== 429) return null;
    // No clear answer: the next request may try again.
    renewals.delete(refreshToken);
    throw error;
  });
  renewals.set(refreshToken, { result, until: now + KEEP_RESULT_MS });
  return result;
}

/**
 * The session with an access token that works, or `null` when the user has to
 * sign in again. The caller must store the token when `isRenewed`. Throws when
 * the access token has run out and the backend cannot be reached.
 */
export async function renewSession(token: JWT | null): Promise<{ token: JWT | null; isRenewed: boolean }> {
  const mock = usesMockAuth();
  if (!isKnownSession(token, mock)) return { token: null, isRenewed: false };
  const current = isActiveSession(token, mock) ? token : null;
  const { backend } = token;
  if (!backend?.refreshToken || backend.expiresAt - Date.now() > RENEW_BEFORE_MS) {
    return { token: current, isRenewed: false };
  }
  try {
    const renewed = await renewOnce(token, backend.refreshToken);
    return renewed ? { token: renewed, isRenewed: true } : { token: current, isRenewed: false };
  } catch (error) {
    if (current) return { token: current, isRenewed: false };
    throw error;
  }
}
