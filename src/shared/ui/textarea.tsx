import * as React from "react";
import { cn } from "@/shared/utils/cn";

/** Grows with its text. `rows` is the height when empty. */
function Textarea({ className, rows, style, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-21 w-full rounded-md border border-input bg-card px-3 py-2.5 text-base transition-colors placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive shell:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className,
      )}
      // field-sizing ignores the rows attribute, so it becomes the minimum height (1.375rem: padding and border).
      style={rows ? { minHeight: `calc(${rows} * 1lh + 1.375rem)`, ...style } : style}
      {...props}
    />
  );
}

export { Textarea };
