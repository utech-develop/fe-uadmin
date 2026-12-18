import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import type messages from "@/locales/vi.json";

export type PageKey = keyof (typeof messages)["pages"];

/** Browser title of a page, from its `pages.*` strings. */
export async function pageMetadata(page: PageKey): Promise<Metadata> {
  const t = await getTranslations("pages");
  return { title: t(`${page}.title`) };
}
