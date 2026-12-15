"use client";

import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useTransition } from "react";

import { usePathname, useRouter } from "@/shared/i18n/navigation";
import type { AppLocale } from "@/shared/i18n/routing";

/** Each language in its own name; never translated. */
export const LOCALE_NAMES: Record<AppLocale, string> = { vi: "Tiếng Việt", en: "English" };

/** Opens the current page in another language, keeping the query string. */
export function useChangeLocale() {
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function changeLocale(next: AppLocale) {
    startTransition(() => {
      router.replace({ pathname, query: Object.fromEntries(searchParams.entries()) }, { locale: next });
    });
  }

  return { locale, changeLocale, isPending };
}
