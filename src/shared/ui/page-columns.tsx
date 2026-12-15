import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/** Main column with a 360px side column; stacked under 1101px. */
export function PageColumns({
  children,
  aside,
  stickyAside = false,
  className,
}: {
  children: ReactNode;
  aside: ReactNode;
  stickyAside?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid items-start gap-5 min-[1600px]:grid-cols-[minmax(0,1fr)_400px] columns:grid-cols-[minmax(0,1fr)_360px]",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
      <aside className={cn("flex min-w-0 flex-col gap-5", stickyAside && "columns:sticky columns:top-20")}>
        {aside}
      </aside>
    </div>
  );
}
