import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";
import { initials } from "@/shared/utils/format";

/** Initials in a circle. Decorative: always show the name next to it or label the button around it. */
export function InitialsAvatar({
  name,
  tone = "muted",
  className,
}: {
  name: string;
  /** `accent` for the signed-in user. */
  tone?: "muted" | "accent";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8.5 shrink-0 items-center justify-center rounded-full text-[13px] font-medium",
        tone === "accent" ? "bg-accent text-accent-foreground" : "bg-muted text-foreground-soft",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

/** Avatar, name and one line of detail: table cells, member lists. */
export function Person({ name, detail, className }: { name: string; detail?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <InitialsAvatar name={name} />
      <div className="min-w-0">
        <p className="truncate font-medium">{name}</p>
        {detail ? <p className="truncate text-[13px] text-muted-foreground">{detail}</p> : null}
      </div>
    </div>
  );
}
