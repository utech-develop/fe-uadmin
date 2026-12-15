import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/utils/cn";

export type RouteState = "past" | "now" | "todo";

export type RouteStop = {
  id: string;
  time: string;
  title: string;
  state: RouteState;
  /** Attendance at the stop: "71/84". */
  note?: ReactNode;
  /** Stops without check-in (lunch, transfer) get a small dot. */
  minor?: boolean;
  href?: string;
};

/** Pin shared by the horizontal and vertical route. */
export function RoutePin({ state, minor, className }: { state: RouteState; minor?: boolean; className?: string }) {
  if (minor) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "relative z-1 my-1.25 size-2.75 rounded-full",
          state === "todo" ? "bg-route-idle" : "bg-primary",
          className,
        )}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative z-1 size-5.25 rounded-full border-3 bg-card",
        state === "past" && "border-primary bg-primary",
        state === "now" && "border-primary ring-4 ring-accent",
        state === "todo" && "border-route-idle",
        className,
      )}
    />
  );
}

/** Horizontal journey of one day: where the group has been and where it is now. Scrolls on phones. */
export function RouteProgress({ label, stops, className }: { label: string; stops: RouteStop[]; className?: string }) {
  const t = useTranslations("ui");
  return (
    <div className={cn("overflow-x-auto", className)}>
      <ol aria-label={label} className="flex pt-1.5 pb-1">
        {stops.map((stop, index) => {
          const body = (
            <>
              <RoutePin state={stop.state} minor={stop.minor} />
              <span className="text-xs text-muted-foreground tabular-nums">{stop.time}</span>
              <span
                className={cn(
                  "max-w-35 text-[13px] leading-tight font-medium",
                  stop.state === "now" && "text-accent-foreground",
                )}
              >
                {stop.title}
              </span>
              {stop.note ? <span className="text-xs text-foreground-soft tabular-nums">{stop.note}</span> : null}
              <span className="sr-only">{t(`route_${stop.state}`)}</span>
            </>
          );
          const bodyClass = "flex flex-col items-center gap-1.5 px-1 text-center";
          return (
            <li
              key={stop.id}
              aria-current={stop.state === "now" ? "step" : undefined}
              className={cn(
                "relative min-w-24 flex-1",
                // Line from the previous pin to this one.
                index > 0 && "before:absolute before:top-[9px] before:-left-1/2 before:h-[3px] before:w-full",
                stop.state === "todo" ? "before:bg-border" : "before:bg-primary",
              )}
            >
              {stop.href ? (
                <Link href={stop.href} className={cn(bodyClass, "hover:underline")}>
                  {body}
                </Link>
              ) : (
                <div className={bodyClass}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
