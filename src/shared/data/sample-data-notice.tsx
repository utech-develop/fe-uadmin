"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import { hasSampleData, subscribeSampleData } from "@/shared/api/sample-data";
import { Callout } from "@/shared/ui/callout";

type SampleDataNoticeProps = {
  /** Path the screen reads, as passed to `api`. */
  path: string;
  /** Screens that also show or reach real records say so. */
  content?: "page" | "organizations" | "events";
};

/** Says that the screen shows invented rows. Renders nothing once the backend answers the path itself (ADR 0013). */
export function SampleDataNotice({ path, content = "page" }: SampleDataNoticeProps) {
  const t = useTranslations("sampleData");
  const isSample = useSyncExternalStore(
    subscribeSampleData,
    () => hasSampleData(path),
    () => false,
  );
  return isSample ? (
    <Callout tone="warning" title={t("title")}>
      {t(content)}
    </Callout>
  ) : null;
}
