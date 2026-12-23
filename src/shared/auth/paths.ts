/** Paths without locale prefix. */
export const LOGIN_PATH = "/login";
export const FORBIDDEN_PATH = "/forbidden";

/**
 * The only pages a guest can open; everything else redirects to login.
 * Signed-in users who open them are sent to `callbackUrl` or home.
 */
export const GUEST_ONLY_PATHS = ["/login", "/register", "/forgot-password", "/reset-password"] as const;

export function isGuestOnlyPath(pathname: string): boolean {
  return GUEST_ONLY_PATHS.some((path) => pathname === path);
}

/** Only allow same-origin relative callback URLs to avoid open redirects. */
export function safeCallbackUrl(value: string | null | undefined, fallback = "/"): string {
  if (!value?.startsWith("/") || value.startsWith("//")) return fallback;
  const base = "https://callback.invalid";
  try {
    const target = new URL(value, base);
    if (target.origin !== base || target.pathname.startsWith("//")) return fallback;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}
