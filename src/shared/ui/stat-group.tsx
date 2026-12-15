import type { ReactNode } from "react";

import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/utils/cn";

export type Stat = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  /** `destructive`: the hint needs action, such as "Còn 13 người". */
  hintTone?: "default" | "destructive";
  /** Opens the list behind the number. */
  href?: string;
};

const cell = "flex min-w-0 flex-col gap-0.5 bg-card px-4.5 py-3.5";

/** Row of headline numbers: four across, two on small screens. */
export function StatGroup({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    // The 1px gaps show the border colour, so dividers are right at any column count.
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border shell:auto-cols-fr shell:grid-flow-col shell:grid-cols-none",
        className,
      )}
    >
      {stats.map((stat) => (
        <div key={stat.label} className={cn(cell, stat.href && "relative hover:bg-row-hover")}>
          <dt className="text-[13px] font-medium text-foreground-soft">
            {stat.href ? (
              <Link href={stat.href} className="after:absolute after:inset-0">
                {stat.label}
              </Link>
            ) : (
              stat.label
            )}
          </dt>
          <dd className="text-2xl leading-tight font-semibold">{stat.value}</dd>
          {stat.hint ? (
            <dd
              className={cn(
                "text-[13px] text-muted-foreground",
                stat.hintTone === "destructive" && "font-medium text-destructive",
              )}
            >
              {stat.hint}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
