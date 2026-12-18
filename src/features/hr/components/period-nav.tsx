"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/ui/button";

/** Previous and next month or week, and back to the current one. */
export function PeriodNav({
  label,
  currentLabel,
  isCurrent,
  onMove,
  onCurrent,
}: {
  label: string;
  /** "Tháng này", "Tuần này". */
  currentLabel: string;
  isCurrent: boolean;
  onMove: (step: -1 | 1) => void;
  onCurrent: () => void;
}) {
  const t = useTranslations("common");
  return (
    <div className="flex items-center gap-1.5">
      <Button variant="outline" size="icon" aria-label={t("previous")} onClick={() => onMove(-1)}>
        <ChevronLeftIcon aria-hidden="true" />
      </Button>
      <p aria-live="polite" className="min-w-34 text-center font-medium tabular-nums">
        {label}
      </p>
      <Button variant="outline" size="icon" aria-label={t("next")} onClick={() => onMove(1)}>
        <ChevronRightIcon aria-hidden="true" />
      </Button>
      {isCurrent ? null : (
        <Button variant="ghost" onClick={onCurrent}>
          {currentLabel}
        </Button>
      )}
    </div>
  );
}

/** Adds whole months to `YYYY-MM`. */
export function addMonths(month: string, step: number): string {
  const [year, index] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, index - 1 + step, 1));
  return date.toISOString().slice(0, 7);
}
