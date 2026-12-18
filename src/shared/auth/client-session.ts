import { signOut } from "next-auth/react";

import { localizePath, splitLocale } from "@/shared/i18n/routing";

import { LOGIN_PATH } from "./paths";

export function loginUrl(currentPath: string): string {
  const { locale } = splitLocale(currentPath);
  const callbackUrl = encodeURIComponent(currentPath);
  return `${localizePath(LOGIN_PATH, locale)}?callbackUrl=${callbackUrl}`;
}

let signingOut = false;

export function redirectToLogin() {
  if (typeof window === "undefined" || signingOut) return;
  signingOut = true;
  const current = `${window.location.pathname}${window.location.search}`;
  const callbackUrl = loginUrl(current);
  void signOut({ callbackUrl }).catch(() => {
    signingOut = false;
    window.location.assign(callbackUrl);
  });
}
