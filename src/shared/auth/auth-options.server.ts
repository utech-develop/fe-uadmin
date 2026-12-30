import "server-only";

import type { NextAuthOptions } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";

import { backendRequest } from "@/shared/api/backend.server";
import { ADMIN_AUTH_PATHS } from "@/shared/api/bff-rules";
import type { UserProfile } from "@/shared/api/contract";
import { getServerEnv } from "@/shared/config/env.server";
import { authCookies, SESSION_MAX_AGE } from "@/shared/config/session-cookie";

import { authenticateByOtp } from "./backend-login.server";
import { LOGIN_PATH, safeCallbackUrl } from "./paths";
import { isActiveSession } from "./permissions";

/** The name after the user edited the profile, read from the backend and never from the browser. */
async function readProfileName({ user, backend }: JWT): Promise<string> {
  const userId = backend ? user.id : null;
  if (!userId) return user.name;
  try {
    const profile = await backendRequest<UserProfile>({
      method: "GET",
      path: "users/me",
      query: new URLSearchParams({ actorUserId: String(userId) }),
      headers: backend ? { Authorization: `Bearer ${backend.accessToken}` } : undefined,
    });
    return profile.fullName || user.name;
  } catch {
    return user.name;
  }
}

let cached: NextAuthOptions | undefined;

/** Built lazily so that `next build` does not need runtime secrets. */
export function getAuthOptions(): NextAuthOptions {
  if (cached) return cached;
  const env = getServerEnv();

  cached = {
    secret: env.NEXTAUTH_SECRET,
    session: { strategy: "jwt", maxAge: SESSION_MAX_AGE },
    cookies: authCookies(),
    pages: { signIn: LOGIN_PATH, error: LOGIN_PATH },
    providers: [
      CredentialsProvider({
        id: "credentials",
        name: "Phone sign-in",
        credentials: {
          phone: { type: "tel" },
          code: { type: "text" },
        },
        async authorize(credentials) {
          if (credentials?.phone && credentials.code) return authenticateByOtp(credentials.phone, credentials.code);
          return null;
        },
      }),
    ],
    events: {
      async signOut({ token }) {
        if (token?.backend?.refreshToken) {
          await backendRequest({
            method: "POST",
            path: ADMIN_AUTH_PATHS.logout,
            body: { refreshToken: token.backend.refreshToken },
          }).catch(() => {
            // Local sign-out must still clear the cookie during a backend outage.
          });
        }
      },
    },
    callbacks: {
      redirect({ url, baseUrl }) {
        if (url.startsWith("/")) return new URL(safeCallbackUrl(url), baseUrl).href;
        const target = URL.parse(url);
        return target?.origin === baseUrl ? target.href : baseUrl;
      },
      async jwt({ token, user, account, trigger }) {
        if (account?.provider === "credentials" && user?.currentUser) {
          return {
            provider: "credentials",
            authMode: "backend",
            backend: user.backend,
            user: user.currentUser,
            sub: user.id,
          };
        }
        if (!isActiveSession(token)) throw new Error("AccessDenied");
        if (trigger === "update") {
          return { ...token, user: { ...token.user, name: await readProfileName(token) } };
        }
        return token;
      },
      session({ session, token }) {
        // Only the user profile reaches the browser.
        session.user = token.user;
        return session;
      },
    },
  };
  return cached;
}
