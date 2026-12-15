"use client";

import { useTranslations } from "next-intl";

import { routing } from "@/shared/i18n/routing";

import { LOCALE_NAMES, useChangeLocale } from "../use-change-locale";

/** Language choice on the sign-in pages, where there is no account menu yet. */
export function LanguageLinks() {
  const t = useTranslations("shell");
  const { locale, changeLocale, isPending } = useChangeLocale();
  return (
    <div role="group" aria-label={t("language")} className="flex gap-1 text-[13px]">
      {routing.locales.map((item) => (
        <button
          key={item}
          type="button"
          lang={item}
          aria-pressed={item === locale}
          disabled={isPending}
          onClick={() => changeLocale(item)}
          className="rounded-sm px-2 py-1 text-muted-foreground hover:text-foreground aria-pressed:font-medium aria-pressed:text-foreground"
        >
          {LOCALE_NAMES[item]}
        </button>
      ))}
    </div>
  );
}
