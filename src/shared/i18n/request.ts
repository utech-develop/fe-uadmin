import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { siteConfig } from "@/shared/config/site";

import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    timeZone: siteConfig.defaultTimeZone,
    messages: (await import(`../../locales/${locale}.json`)).default,
  };
});
