import { localizePath, splitLocale } from "@/shared/i18n/routing";

import { LOGIN_PATH } from "./paths";

export function loginUrl(currentPath: string): string {
  const { locale } = splitLocale(currentPath);
  const callbackUrl = encodeURIComponent(currentPath);
  return `${localizePath(LOGIN_PATH, locale)}?callbackUrl=${callbackUrl}`;
}

export function redirectToLogin() {
  if (typeof window === "undefined") return;
  const current = `${window.location.pathname}${window.location.search}`;
  window.location.assign(loginUrl(current));
}
