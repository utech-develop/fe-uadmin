import { getToken } from "next-auth/jwt";
import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";

import { buildContentSecurityPolicy } from "@/shared/config/csp";
import { sessionCookieName } from "@/shared/config/session-cookie";
import { canAccessPath, homePath } from "@/shared/auth/access";
import { FORBIDDEN_PATH, isGuestOnlyPath, LOGIN_PATH, safeCallbackUrl } from "@/shared/auth/paths";
import { renewSession } from "@/shared/auth/session-renewal.server";
import { sessionCookie } from "@/shared/auth/session.server";
import { localizePath, routing, splitLocale } from "@/shared/i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);

/** Adds request headers to a NextResponse.next()/rewrite() made by another middleware. */
function addRequestHeaders(response: NextResponse, extra: Record<string, string>) {
  const overridden = response.headers.get("x-middleware-override-headers");
  if (overridden === null) return; // redirect: nothing is rendered
  const names = new Set(overridden.split(",").filter(Boolean));
  for (const [name, value] of Object.entries(extra)) {
    response.headers.set(`x-middleware-request-${name}`, value);
    names.add(name);
  }
  response.headers.set("x-middleware-override-headers", [...names].join(","));
}

/** The session with working tokens. A backend that does not answer means "not signed in" now, but keeps the cookie. */
async function readSession(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: sessionCookieName(),
  });
  try {
    return await renewSession(token);
  } catch {
    return { token: null, isRenewed: false };
  }
}

/**
 * Runs before every page request:
 * 1. builds a per-request CSP nonce,
 * 2. renews the backend tokens before they run out, and hands the new cookie
 *    to the browser and to the page being rendered,
 * 3. guards pages on the server (guests → login with callbackUrl, missing
 *    permission → 403 page, see `shared/auth/access.ts`),
 * 4. resolves the locale (next-intl).
 */
export default async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildContentSecurityPolicy(nonce);

  const { locale, pathname } = splitLocale(request.nextUrl.pathname);
  const { token, isRenewed } = await readSession(request);
  const user = token?.user ?? null;
  const renewedCookie = token && isRenewed ? await sessionCookie(token) : null;
  const finish = (response: NextResponse) => {
    response.headers.set("Content-Security-Policy", csp);
    if (renewedCookie) response.cookies.set(...renewedCookie);
    return response;
  };
  const redirectTo = (target: string | URL) => finish(NextResponse.redirect(new URL(target, request.url)));

  if (!user && !isGuestOnlyPath(pathname)) {
    const url = new URL(localizePath(LOGIN_PATH, locale), request.url);
    url.searchParams.set("callbackUrl", `${request.nextUrl.pathname}${request.nextUrl.search}`);
    return redirectTo(url);
  }

  if (user) {
    const home = homePath(user);
    if (isGuestOnlyPath(pathname)) {
      return redirectTo(safeCallbackUrl(request.nextUrl.searchParams.get("callbackUrl"), localizePath(home, locale)));
    }
    // "/" is the workspace overview; system administrators have their own.
    if (pathname === "/" && home !== "/") return redirectTo(localizePath(home, locale));
    if (!canAccessPath(user, pathname)) return redirectTo(localizePath(FORBIDDEN_PATH, locale));
  }

  // Let next-intl see the untouched request (wrapping it breaks client-side
  // navigation in Next 16.5), then pass the nonce to rendering as request
  // headers; Next.js reads it from the CSP header and adds it to its scripts.
  const response = intlMiddleware(request);
  addRequestHeaders(response, { "x-nonce": nonce, "content-security-policy": csp });
  return finish(response);
}

export const config = {
  // Pages only: skip API routes, Next internals and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
