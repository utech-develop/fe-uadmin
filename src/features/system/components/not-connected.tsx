import { UnplugIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/shared/ui/feedback/states";
import { Panel } from "@/shared/ui/panel";

/** Shown instead of an error while the backend does not have the proposed endpoint of a screen. */
export function NotConnected() {
  const t = useTranslations("system");
  return (
    <Panel>
      <EmptyState
        icon={<UnplugIcon strokeWidth={1.5} />}
        title={t("notConnected")}
        description={t("notConnectedHint")}
      />
    </Panel>
  );
}
