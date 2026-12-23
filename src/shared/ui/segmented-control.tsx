"use client";

import type { ReactNode } from "react";

import { useActiveInView } from "@/shared/hooks/use-active-in-view";
import { cn } from "@/shared/utils/cn";

export type SegmentOption<T extends string> = { value: T; label: ReactNode; count?: number };

/** Two to six exclusive views of the same data: "Tất cả 84 · Có mặt 71 · Chưa 13". Scrolls sideways on a phone. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: {
  /** Group name for screen readers. */
  label: string;
  options: SegmentOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
}) {
  const ref = useActiveInView<HTMLDivElement>(
    [value, ...options.map((option) => option.count ?? "")].join(),
    "[aria-pressed=true]",
  );
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex w-fit max-w-full [scrollbar-width:none] gap-0.5 overflow-x-auto rounded-md bg-muted p-0.5",
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onValueChange(option.value)}
          className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-sm px-3 text-[13px] whitespace-nowrap text-foreground-soft outline-offset-[-2px]! hover:text-foreground aria-pressed:bg-card aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_1px_var(--border)]"
        >
          {option.label}
          {option.count !== undefined ? (
            <span className="text-xs text-muted-foreground tabular-nums">{option.count}</span>
          ) : null}
        </button>
      ))}
    </div>
  );
}
