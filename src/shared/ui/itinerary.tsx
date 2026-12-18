import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { RoutePin, type RouteState } from "@/shared/ui/route-progress";
import { cn } from "@/shared/utils/cn";

export type ItineraryStop = {
  id: string;
  time: string;
  title: ReactNode;
  detail?: ReactNode;
  state: RouteState;
  minor?: boolean;
  /** Progress or buttons at the right of the stop. */
  trailing?: ReactNode;
};

export type ItineraryDay = { id: string; title: string; detail?: string; stops: ItineraryStop[] };

/** Vertical schedule by day, with time on the left and a card per stop. */
export function Itinerary({ days, className }: { days: ItineraryDay[]; className?: string }) {
  const t = useTranslations("ui");
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {days.map((day) => (
        <section key={day.id} aria-labelledby={`day-${day.id}`}>
          <div className="mb-1 flex flex-wrap items-baseline gap-x-3 shell:ml-26">
            <h3 id={`day-${day.id}`} className="text-[15px] font-semibold">
              {day.title}
            </h3>
            {day.detail ? <span className="text-[13px] text-muted-foreground">{day.detail}</span> : null}
          </div>
          <ol>
            {day.stops.map((stop, index) => (
              <li
                key={stop.id}
                aria-current={stop.state === "now" ? "step" : undefined}
                className="grid grid-cols-[48px_24px_minmax(0,1fr)] gap-x-2 shell:grid-cols-[64px_28px_minmax(0,1fr)] shell:gap-x-3"
              >
                <span className="pt-3.5 text-right font-medium tabular-nums">{stop.time}</span>
                <span className="relative flex justify-center pt-3.25">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-0 bottom-0 w-[3px]",
                      index === 0 && "top-5.5",
                      index === day.stops.length - 1 && "bottom-auto h-5.5",
                      index === 0 && day.stops.length === 1 && "hidden",
                      stop.state === "past" && "bg-primary",
                      stop.state === "todo" && "bg-border",
                      stop.state === "now" && "bg-[linear-gradient(var(--primary)_22px,var(--border)_22px)]",
                    )}
                  />
                  <RoutePin state={stop.state} minor={stop.minor} />
                </span>
                <div className="min-w-0 pt-2 pb-3">
                  <div
                    className={cn(
                      "flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-md border bg-card px-4 py-3",
                      stop.state === "now" && "border-l-3 border-l-primary",
                    )}
                  >
                    <div className="min-w-0 flex-1 basis-60">
                      <p className="font-medium">
                        {stop.title}
                        <span className="sr-only"> ({t(`route_${stop.state}`)})</span>
                      </p>
                      {stop.detail ? <p className="text-[13px] text-muted-foreground">{stop.detail}</p> : null}
                    </div>
                    {stop.trailing ? (
                      <div className="flex min-w-50 flex-wrap items-center gap-x-3 gap-y-1.5 sm:justify-end">
                        {stop.trailing}
                      </div>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
