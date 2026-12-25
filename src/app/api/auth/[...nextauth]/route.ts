import NextAuth from "next-auth";

import { getAuthOptions } from "@/shared/auth/auth-options.server";
import { getSessionProfile } from "@/shared/auth/session.server";
import { SESSION_MAX_AGE } from "@/shared/config/session-cookie";

type Context = { params: Promise<{ nextauth: string[] }> };

function handler(request: Request, context: Context) {
  return NextAuth(request as never, context as never, getAuthOptions());
}

/**
 * Same answer as next-auth, which would also write the cookie back on every
 * read and so could overwrite one that another request has just renewed.
 */
async function readSession() {
  const user = await getSessionProfile();
  const expires = new Date(Date.now() + SESSION_MAX_AGE * 1000).toISOString();
  return Response.json(user ? { user, expires } : {}, { headers: { "Cache-Control": "private, no-store" } });
}

async function handleGet(request: Request, context: Context) {
  const { nextauth } = await context.params;
  return nextauth.length === 1 && nextauth[0] === "session" ? readSession() : handler(request, context);
}

export { handleGet as GET, handler as POST };
