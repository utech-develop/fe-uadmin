import { SearchIcon } from "lucide-react";
import type { ComponentProps } from "react";

import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/utils/cn";

/** Search box with a magnifier. `label` is read by screen readers; the placeholder is only a hint. */
export function SearchInput({
  label,
  className,
  ...props
}: Omit<ComponentProps<typeof Input>, "type"> & { label: string }) {
  return (
    <div className={cn("relative w-full max-w-105", className)}>
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input type="search" aria-label={label} autoComplete="off" className="pl-9" {...props} />
    </div>
  );
}
