"use client";

import { useTranslations } from "next-intl";

import { WORK_MARKS, isOneOf, type WorkMark } from "@/shared/api/enums";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { cn } from "@/shared/utils/cn";

const TONES: Record<WorkMark, string> = {
  X: "bg-accent text-accent-foreground",
  H: "bg-muted text-foreground-soft",
  M: "bg-warning-soft text-warning",
  T: "bg-info-soft text-info",
  P: "bg-muted text-foreground-soft",
  V: "bg-destructive-soft text-destructive",
};

/** One letter of the timesheet. The letter carries the meaning, the colour only helps to scan. */
export function WorkMarkBadge({ mark, className }: { mark: string | null; className?: string }) {
  const label = useEnumLabel("workMark");
  if (!mark) return null;
  return (
    <span
      title={label(mark)}
      className={cn(
        "inline-flex size-6.5 items-center justify-center rounded-sm text-[13px] font-semibold",
        isOneOf(WORK_MARKS, mark) ? TONES[mark] : "bg-muted",
        className,
      )}
    >
      {mark}
      <span className="sr-only"> {label(mark)}</span>
    </span>
  );
}

export function WorkMarkLegend() {
  const t = useTranslations("attendance");
  const label = useEnumLabel("workMark");
  return (
    <ul aria-label={t("legend")} className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-foreground-soft">
      {WORK_MARKS.map((mark) => (
        <li key={mark} className="flex items-center gap-1.5">
          <span aria-hidden="true">
            <WorkMarkBadge mark={mark} className="size-5.5 text-xs" />
          </span>
          <span className="sr-only">{mark}:</span>
          {label(mark)}
        </li>
      ))}
    </ul>
  );
}
