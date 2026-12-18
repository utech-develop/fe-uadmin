import { useTranslations } from "next-intl";

import { PageHeader } from "@/shared/ui/page-header";

import { BasicsSection } from "../components/basics-section";
import { DataSection } from "../components/data-section";
import { FormSection } from "../components/form-section";
import { InteractionSection } from "../components/interaction-section";
import { WorkflowSection } from "../components/workflow-section";

/** Every component of `src/shared/ui` with made-up content. Add a sample here with each new component. */
export function UiKitPage() {
  const t = useTranslations("uiKit");
  return (
    <div className="flex flex-col gap-10">
      <PageHeader title={t("title")} description="src/shared/ui, chỉ có khi APP_ENV khác production." />
      <BasicsSection />
      <InteractionSection />
      <DataSection />
      <FormSection />
      <WorkflowSection />
    </div>
  );
}
