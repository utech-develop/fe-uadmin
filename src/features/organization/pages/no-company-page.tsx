import { Building2Icon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/shared/ui/feedback/states";
import { Panel } from "@/shared/ui/panel";

/** Home of a business account whose company the backend did not name at sign-in (ADR 0014). */
export async function NoCompanyPage() {
  const t = await getTranslations("organization");
  return (
    <Panel>
      <EmptyState icon={<Building2Icon />} title={t("noCompanyTitle")} description={t("noCompanyHint")} />
    </Panel>
  );
}
