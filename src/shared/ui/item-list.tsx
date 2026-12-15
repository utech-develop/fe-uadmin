import type { ComponentProps, ReactNode } from "react";

import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/utils/cn";

const TONES = {
  primary: "text-accent-foreground",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
  muted: "text-muted-foreground",
};

export type IconTone = keyof typeof TONES;

/** Coloured 20px icon at the start of a row. The row text must say the same thing. */
export function ToneIcon({ tone = "primary", children }: { tone?: IconTone; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex size-5 shrink-0 items-center justify-center [&>svg]:size-4.5", TONES[tone])}
    >
      {children}
    </span>
  );
}

/** Ruled list inside a `Panel`. Children are `ItemRow`s. */
export function ItemList({ className, ...props }: ComponentProps<"ul">) {
  return <ul className={cn("divide-y", className)} {...props} />;
}

type ItemRowProps = {
  /** `ToneIcon`, `InitialsAvatar` or `OrgLogo`. */
  media?: ReactNode;
  title: ReactNode;
  detail?: ReactNode;
  /** Badge, number or buttons on the right. They stay clickable when the row is a link. */
  trailing?: ReactNode;
  /** Makes the whole row open a page. */
  href?: string;
  className?: string;
};

export function ItemRow({ media, title, detail, trailing, href, className }: ItemRowProps) {
  return (
    <li
      className={cn(
        "relative flex min-h-12 flex-wrap items-center gap-x-3 gap-y-2 px-4.5 py-2.5",
        href && "hover:bg-row-hover",
        className,
      )}
    >
      {media}
      <div className="min-w-0 flex-1 basis-40">
        <p className="font-medium">
          {href ? (
            <Link href={href} className="after:absolute after:inset-0">
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        {detail ? <p className="text-[13px] text-muted-foreground">{detail}</p> : null}
      </div>
      {trailing ? (
        <div className="flex items-center gap-2 [&_a]:relative [&_a]:z-10 [&_button]:relative [&_button]:z-10">
          {trailing}
        </div>
      ) : null}
    </li>
  );
}
