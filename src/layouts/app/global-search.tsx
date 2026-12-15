"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import { usePathname, useRouter } from "@/shared/i18n/navigation";
import { SearchInput } from "@/shared/ui/search-input";

/** Opens `/search?q=…`. The results page belongs to a feature. */
export function GlobalSearch() {
  const t = useTranslations("shell");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = pathname === "/search" ? (searchParams.get("q") ?? "") : "";

  return (
    <form
      role="search"
      className="min-w-0 flex-1"
      onSubmit={(event) => {
        event.preventDefault();
        const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
        if (q) router.push({ pathname: "/search", query: { q } });
      }}
    >
      {/* The key puts the box back in step with the URL after navigation. */}
      <SearchInput
        key={current}
        name="q"
        label={t("search")}
        placeholder={t("searchPlaceholder")}
        defaultValue={current}
        maxLength={100}
      />
    </form>
  );
}
