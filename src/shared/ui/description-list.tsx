import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

export type DescriptionItem = { label: string; value: ReactNode };

/** Label and value pairs: event details, organisation profile, review step. */
export function DescriptionList({ items, className }: { items: DescriptionItem[]; className?: string }) {
  return (
    <dl className={cn("grid gap-x-4 gap-y-2.5 shell:grid-cols-[130px_minmax(0,1fr)]", className)}>
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt className="text-muted-foreground not-first:mt-1 shell:not-first:mt-0">{item.label}</dt>
          <dd className="min-w-0 wrap-break-word">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
