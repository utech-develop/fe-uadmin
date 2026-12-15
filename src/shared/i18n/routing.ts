import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["vi", "en"],
  defaultLocale: "vi",
  // Vietnamese URLs have no prefix (/events), English ones do (/en/events).
  localePrefix: "as-needed",
});

export type AppLocale = (typeof routing.locales)[number];

/** Path of `pathname` in `locale`, following the `as-needed` prefix rule. */
export function localizePath(pathname: string, locale: string): string {
  if (locale === routing.defaultLocale) return pathname;
  return pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
}

/** Splits `/en/account` into `{ locale: "en", pathname: "/account" }`. */
export function splitLocale(pathname: string): { locale: AppLocale; pathname: string } {
  const [, first, ...rest] = pathname.split("/");
  const match = routing.locales.find((locale) => locale === first);
  if (!match) return { locale: routing.defaultLocale, pathname: pathname || "/" };
  return { locale: match, pathname: `/${rest.join("/")}` };
}
