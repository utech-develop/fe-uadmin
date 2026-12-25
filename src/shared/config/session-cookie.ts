import type { CookiesOptions } from "next-auth";

/**
 * next-auth cookies under this app's own prefix. Cookies ignore the port, so
 * with the default names fe-ucms and fe-uadmin on localhost would overwrite
 * each other's session. Imported by the proxy, so no `server-only` here.
 */
const PREFIX = "uadmin";

/** Same rule as next-auth: the `__Secure-` prefix is only valid over https. */
function usesSecureCookies(): boolean {
  const url = process.env.NEXTAUTH_URL;
  return url ? url.startsWith("https://") : Boolean(process.env.VERCEL);
}

/** Seconds without any request after which the user signs in again. */
export const SESSION_MAX_AGE = 7 * 24 * 60 * 60;

export function sessionCookieName(): string {
  return `${usesSecureCookies() ? "__Secure-" : ""}${PREFIX}.session-token`;
}

function cookieOptions() {
  return { httpOnly: true, sameSite: "lax", path: "/", secure: usesSecureCookies() } as const;
}

/** For writing the session outside next-auth, after its tokens were renewed. */
export function sessionCookieOptions() {
  return { ...cookieOptions(), maxAge: SESSION_MAX_AGE };
}

export function authCookies(): Partial<CookiesOptions> {
  const secure = usesSecureCookies();
  const options = cookieOptions();
  return {
    sessionToken: { name: sessionCookieName(), options },
    callbackUrl: { name: `${secure ? "__Secure-" : ""}${PREFIX}.callback-url`, options },
    csrfToken: { name: `${secure ? "__Host-" : ""}${PREFIX}.csrf-token`, options },
  };
}
