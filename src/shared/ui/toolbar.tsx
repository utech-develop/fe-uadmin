import type { ComponentProps } from "react";

import { cn } from "@/shared/utils/cn";

/** Row above a list: search, filters, then buttons pushed right with `ToolbarActions`. */
export function Toolbar({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap items-center gap-2.5", className)} {...props} />;
}

export function ToolbarActions({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap items-center gap-2 sm:ml-auto", className)} {...props} />;
}
