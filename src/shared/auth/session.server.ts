import "server-only";

import { decode, encode, type JWT } from "next-auth/jwt";
import { cookies } from "next/headers";
import { cache } from "react";

import { getServerEnv, usesMockAuth } from "@/shared/config/env.server";
import { SESSION_MAX_AGE, sessionCookieName, sessionCookieOptions } from "@/shared/config/session-cookie";

import { isActiveSession, isKnownSession } from "./permissions";
import { renewSession } from "./session-renewal.server";
import type { CurrentUser } from "./types";

/** Joins next-auth's chunked cookies (`name.0`, `name.1`, ...). */
function readSessionCookie(store: Awaited<ReturnType<typeof cookies>>): string | undefined {
  const name = sessionCookieName();
  const whole = store.get(name)?.value;
  if (whole) return whole;
  const chunks = store
    .getAll()
    .filter((cookie) => cookie.name.startsWith(`${name}.`))
    .sort((a, b) => Number(a.name.split(".").pop()) - Number(b.name.split(".").pop()));
  return chunks.length ? chunks.map((cookie) => cookie.value).join("") : undefined;
}

async function decodeSessionCookie(): Promise<JWT | null> {
  const raw = readSessionCookie(await cookies());
  if (!raw) return null;
  try {
    return await decode({ token: raw, secret: getServerEnv().NEXTAUTH_SECRET });
  } catch {
    return null;
  }
}

/** Name, value and options of the cookie that stores `token`. It stays far below the 4 KB one cookie may hold. */
export async function sessionCookie(token: JWT) {
  const value = await encode({ token, secret: getServerEnv().NEXTAUTH_SECRET, maxAge: SESSION_MAX_AGE });
  return [sessionCookieName(), value, sessionCookieOptions()] as const;
}

/** Reads the session cookie in Server Components and Server Actions. The proxy has already renewed it. */
async function getSessionToken(): Promise<JWT | null> {
  const token = await decodeSessionCookie();
  return isActiveSession(token, usesMockAuth()) ? token : null;
}

/** Who the cookie belongs to, even while the tokens in it wait to be renewed. For display only, never to allow anything. */
export async function getSessionProfile(): Promise<CurrentUser | null> {
  const token = await decodeSessionCookie();
  return isKnownSession(token, usesMockAuth()) ? token.user : null;
}

/**
 * For route handlers, which the proxy skips: renews the tokens when needed and
 * stores them in the cookie. Throws an `ApiError` when the backend cannot be reached.
 */
export async function getRenewedSessionToken(): Promise<JWT | null> {
  const { token, isRenewed } = await renewSession(await decodeSessionCookie());
  if (token && isRenewed) (await cookies()).set(...(await sessionCookie(token)));
  return token;
}

/** Cached per request: layouts and pages can all call it. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = await getSessionToken();
  return token?.user ?? null;
});
