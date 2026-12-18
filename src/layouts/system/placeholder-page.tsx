import { HammerIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/shared/ui/feedback/states";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel } from "@/shared/ui/panel";

import type { PageKey } from "./page-metadata";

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
