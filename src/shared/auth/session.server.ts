import "server-only";

import { decode, type JWT } from "next-auth/jwt";
import { cookies } from "next/headers";
import { cache } from "react";

import { getServerEnv, usesMockAuth } from "@/shared/config/env.server";
import { sessionCookieName } from "@/shared/config/session-cookie";

import { isActiveSession } from "./permissions";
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

/** Reads the session cookie in Server Components and Server Actions. */
export async function getSessionToken(): Promise<JWT | null> {
  const raw = readSessionCookie(await cookies());
  if (!raw) return null;
  try {
    const token = await decode({ token: raw, secret: getServerEnv().NEXTAUTH_SECRET });
    return isActiveSession(token, usesMockAuth()) ? token : null;
  } catch {
    return null;
  }
}

/** Cached per request: layouts and pages can all call it. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = await getSessionToken();
  return token?.user ?? null;
});
