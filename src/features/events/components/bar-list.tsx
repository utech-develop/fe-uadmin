import type { ReactNode } from "react";

import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/utils/cn";

export type Bar = {
  id: string;
  label: string;
  detail?: ReactNode;
  value: number;
  valueText: string;
  href?: string;
  isWeak?: boolean;
};

/**
 * Horizontal bars with their names and values written out, longest scale 100%.
 * One measure, one colour; the weak ones are also marked in words by `detail`.
 */
export function BarList({ label, bars, max }: { label: string; bars: Bar[]; max: number }) {
  return (
    <ol aria-label={label} className="flex flex-col gap-3">
      {bars.map((bar) => (
        <li key={bar.id} title={`${bar.label}: ${bar.valueText}`} className="flex flex-col gap-1">
          <span className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate font-medium">
              {bar.href ? (
                <Link href={bar.href} className="hover:underline">
                  {bar.label}
                </Link>
              ) : (
                bar.label
              )}
            </span>
            <span className="shrink-0 font-medium tabular-nums">{bar.valueText}</span>
          </span>
          <span aria-hidden="true" className="h-2 overflow-hidden rounded-r-sm bg-muted">
            <span
              className={cn("block h-full rounded-r-sm bg-chart-1", bar.isWeak && "bg-chart-2")}
              style={{ width: `${max ? Math.min(100, (bar.value / max) * 100) : 0}%` }}
            />
          </span>
          {bar.detail ? <span className="text-[13px] text-muted-foreground">{bar.detail}</span> : null}
        </li>
      ))}
    </ol>
  );
}
