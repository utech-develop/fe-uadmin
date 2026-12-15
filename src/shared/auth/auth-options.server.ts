import "server-only";

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import { mockUserStore } from "@/mock-data/users.server";
import { getServerEnv } from "@/shared/config/env.server";
import { authCookies } from "@/shared/config/session-cookie";

import { LOGIN_PATH, safeCallbackUrl } from "./paths";
import { isActiveSession } from "./permissions";
import type { CurrentUser } from "./types";

/**
 * Checks the credentials against the mock accounts. There is no backend yet.
 * Their passwords are in the repository, so production refuses all of them
 * (see docs/decisions/0007-mock-data.md).
 */
function findUser(username: string, password: string): CurrentUser | null {
  if (getServerEnv().APP_ENV === "production") return null;
  const user = mockUserStore.users.find((item) => item.username === username && item.password === password);
  if (!user) return null;
  const { id, name, email, accountType, organization, orgRole, permissions } = user;
  return { id, name, email, accountType, organization, orgRole, permissions };
}

let cached: NextAuthOptions | undefined;

/** Built lazily so that `next build` does not need runtime secrets. */
export function getAuthOptions(): NextAuthOptions {
  if (cached) return cached;
  const env = getServerEnv();

  cached = {
    secret: env.NEXTAUTH_SECRET,
    session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
    cookies: authCookies(),
    pages: { signIn: LOGIN_PATH, error: LOGIN_PATH },
    providers: [
      CredentialsProvider({
        id: "credentials",
        name: "Username and password",
        credentials: {
          username: { type: "text" },
          password: { type: "password" },
        },
        authorize(credentials) {
          if (!credentials?.username || !credentials.password) return null;
          const user = findUser(credentials.username, credentials.password);
          return user ? { id: user.id, currentUser: user } : null;
        },
      }),
    ],
    callbacks: {
      redirect({ url, baseUrl }) {
        if (url.startsWith("/")) return new URL(safeCallbackUrl(url), baseUrl).href;
        const target = URL.parse(url);
        return target?.origin === baseUrl ? target.href : baseUrl;
      },
      jwt({ token, user, account }) {
        if (account?.provider === "credentials" && user?.currentUser) {
          return { provider: "credentials", user: user.currentUser, sub: user.id };
        }
        if (!isActiveSession(token)) throw new Error("AccessDenied");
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
