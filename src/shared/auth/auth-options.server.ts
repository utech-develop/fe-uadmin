import "server-only";

import type { NextAuthOptions } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";

import { backendRequest } from "@/shared/api/backend.server";
import { ADMIN_AUTH_PATHS } from "@/shared/api/bff-rules";
import type { UserProfile } from "@/shared/api/contract";
import { backendIdentity } from "@/shared/api/identity.server";
import { mockUserStore, type MockUser } from "@/mock-data/users.server";
import { getServerEnv, usesMockAuth } from "@/shared/config/env.server";
import { authCookies } from "@/shared/config/session-cookie";

import { authenticateAdmin } from "./backend-login.server";
import { LOGIN_PATH, safeCallbackUrl } from "./paths";
import { isActiveSession } from "./permissions";
import type { CurrentUser } from "./types";

function toCurrentUser(user: MockUser): CurrentUser {
  const { id, name, email, accountType, organization, orgRole, permissions } = user;
  return { canChangePassword: true, id, name, email, accountType, organization, orgRole, permissions };
}

function findMockUser(username: string, password: string): CurrentUser | null {
  const user = mockUserStore.users.find((item) => item.username === username && item.password === password);
  return user ? toCurrentUser(user) : null;
}

/** The one-time token handed out right after sign-up. */
function redeemSignupToken(token: string): CurrentUser | null {
  const entry = mockUserStore.signinTokens.get(token);
  mockUserStore.signinTokens.delete(token);
  const user = entry && entry.expiresAt > Date.now() && mockUserStore.users.find((item) => item.id === entry.userId);
  return user ? { ...toCurrentUser(user), canChangePassword: false } : null;
}

/** The name after the user edited the profile, read from the backend and never from the browser. */
async function readProfileName({ user, backend }: JWT): Promise<string> {
  const userId = backend ? user.id : backendIdentity(user)?.userId;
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
    session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
    cookies: authCookies(),
    pages: { signIn: LOGIN_PATH, error: LOGIN_PATH },
    providers: [
      CredentialsProvider({
        id: "credentials",
        name: "Admin sign-in",
        credentials: {
          phone: { type: "tel" },
          code: { type: "text" },
          username: { type: "text" },
          password: { type: "password" },
          signupToken: { type: "text" },
        },
        async authorize(credentials) {
          if (credentials?.phone && credentials.code) return authenticateAdmin(credentials.phone, credentials.code);
          if (usesMockAuth() && credentials?.signupToken) {
            const signedUp = redeemSignupToken(credentials.signupToken);
            return signedUp ? { id: signedUp.id, currentUser: signedUp } : null;
          }
          if (!usesMockAuth() || !credentials?.username || !credentials.password) return null;
          const user = findMockUser(credentials.username, credentials.password);
          return user ? { id: user.id, currentUser: user } : null;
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
            authMode: usesMockAuth() ? "mock" : "backend",
            backend: user.backend,
            user: user.currentUser,
            sub: user.id,
          };
        }
        if (!isActiveSession(token, usesMockAuth())) throw new Error("AccessDenied");
        if (trigger === "update") {
          return { ...token, user: { ...token.user, name: await readProfileName(token) } };
        }
        return token;
      },
      session({ session, token }) {
        // Only the user profile reaches the browser.
        session.user = token.user;
        if (token.backend)
          session.expires = new Date(Math.min(Date.parse(session.expires), token.backend.expiresAt)).toISOString();
        return session;
      },
    },
  };
  return cached;
}
