import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/** Save/cancel bar that stays at the bottom of the screen while a long form scrolls. */
export function ActionBar({
  children,
  info,
  className,
}: {
  /** Buttons, main action last. */
  children: ReactNode;
  /** Left side: validation error, "3 thay đổi chưa lưu". */
  info?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "sticky bottom-2 z-15 mt-1 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card py-2.5 pr-3 pl-4 shadow-[0_4px_16px_rgb(19_36_27/0.1)] sm:bottom-3",
        className,
      )}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-3 text-[13px]">{info}</div>
      <div className="flex gap-2 max-sm:w-full max-sm:*:flex-1 sm:ml-auto">{children}</div>
    </div>
  );
}
