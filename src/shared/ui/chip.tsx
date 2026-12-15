import { Slot } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

const chipClass =
  "inline-flex min-h-8.5 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-card px-3 text-[13px] text-foreground-soft hover:border-primary aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-accent-foreground aria-[current=true]:border-primary aria-[current=true]:bg-accent aria-[current=true]:font-medium aria-[current=true]:text-accent-foreground [&_svg]:size-3.5";

type ChipProps = ComponentProps<"button"> & {
  /** On a button it sets `aria-pressed`; with `asChild` (a link) it sets `aria-current`. */
  selected?: boolean;
  asChild?: boolean;
};

/** Filter choice. Use `asChild` with a `Link` when the filter lives in the URL. */
export function Chip({ selected = false, asChild = false, className, type, ...props }: ChipProps) {
  if (asChild) {
    return <Slot.Root aria-current={selected ? "true" : undefined} className={cn(chipClass, className)} {...props} />;
  }
  return <button type={type ?? "button"} aria-pressed={selected} className={cn(chipClass, className)} {...props} />;
}

/** Wrapping row of chips with a group name for screen readers. */
export function ChipGroup({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {children}
    </div>
  );
}
