"use client";

import { useQueries } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import type { EventStop, TravelEvent } from "@/shared/api/contract";
import { sortStops, statsOptions, stopStates, stopTime } from "@/shared/data/events";
import { RouteProgress } from "@/shared/ui/route-progress";
import { dayKey, formatTime, todayIso } from "@/shared/utils/format";

import { LIVE_REFRESH_MS } from "../api/queries";

/** Stops of today (or of the first day when the event is not running) on one line, with who is present. */
export function StopProgress({ event, stops, now }: { event: TravelEvent; stops: EventStop[]; now: number }) {
  const t = useTranslations("events");
  const sorted = sortStops(stops);
  const dayOf = (stop: EventStop) => (stopTime(stop) ? dayKey(stopTime(stop)!) : "");
  const today = sorted.filter((stop) => dayOf(stop) === todayIso());
  const shown = today.length ? today : sorted.filter((stop) => dayOf(stop) === (sorted[0] ? dayOf(sorted[0]) : ""));
  const states = stopStates(event, sorted, now);
  const opened = shown.filter((stop) => stop.requiresCheckin && states.get(stop.id) !== "todo");
  const stats = useQueries({
    queries: opened.map((stop) => ({
      ...statsOptions(event.id, stop.id),
      refetchInterval: states.get(stop.id) === "now" ? LIVE_REFRESH_MS : (false as const),
    })),
    combine: (results) => new Map(opened.map((stop, index) => [stop.id, results[index]?.data])),
  });
  return (
    <RouteProgress
      label={t("todayRoute")}
      stops={shown.map((stop) => {
        const data = stats.get(stop.id);
        return {
          id: String(stop.id),
          time: formatTime(stopTime(stop)),
          title: stop.name,
          state: states.get(stop.id) ?? "todo",
          minor: !stop.requiresCheckin,
          note: data ? `${(data.present ?? 0) + (data.late ?? 0)}/${data.total ?? 0}` : undefined,
          href: stop.requiresCheckin ? `/events/${event.code}/itinerary/${stop.id}` : undefined,
        };
      })}
    />
  );
}
