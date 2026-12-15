import { HammerIcon } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import type messages from "@/locales/vi.json";
import { EmptyState } from "@/shared/ui/feedback/states";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel } from "@/shared/ui/panel";

type PageKey = keyof (typeof messages)["pages"];

export async function placeholderMetadata(page: PageKey): Promise<Metadata> {
  const t = await getTranslations("pages");
  return { title: t(`${page}.title`) };
}

type PlaceholderPageProps = {
  page: PageKey;
  /** False when a layout above already shows the page heading. */
  withHeader?: boolean;
};

/**
 * Stands in for a screen that is not built yet. Replace the whole page file
 * with a feature page; delete this component when the last one is gone.
 */
export async function PlaceholderPage({ page, withHeader = true }: PlaceholderPageProps) {
  const [t, tPages] = await Promise.all([getTranslations("placeholder"), getTranslations("pages")]);
  return (
    <>
      {withHeader ? <PageHeader title={tPages(`${page}.title`)} description={tPages(`${page}.description`)} /> : null}
      <Panel>
        <EmptyState icon={<HammerIcon strokeWidth={1.5} />} title={t("title")} description={t("description")} />
      </Panel>
    </>
  );
}
