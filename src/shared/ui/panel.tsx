import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

type PanelProps = ComponentProps<"section"> & {
  /** Green left edge for the thing that needs attention now, such as the stop being checked in. */
  accent?: boolean;
};

/** White bordered box, the basic block of a page. Put `PanelHeader`, `PanelBody` or a list/table inside. */
export function Panel({ accent = false, className, ...props }: PanelProps) {
  return (
    <section
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border bg-card text-card-foreground",
        accent && "border-l-3 border-l-primary",
        className,
      )}
      {...props}
    />
  );
}

type PanelHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Number of items in the list below. */
  count?: ReactNode;
  badges?: ReactNode;
  /** Small buttons or a link on the right. */
  actions?: ReactNode;
  className?: string;
};

export function PanelHeader({ title, description, count, badges, actions, className }: PanelHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b px-4.5 py-3 last:border-b-0",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[15px] leading-snug font-semibold">{title}</h2>
          {count !== undefined ? <span className="text-[13px] text-muted-foreground tabular-nums">{count}</span> : null}
          {badges}
        </div>
        {description ? <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function PanelBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-4 px-4.5 py-4", className)} {...props} />;
}

export function PanelFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap items-center gap-2 border-t px-4.5 py-3", className)} {...props} />;
}
