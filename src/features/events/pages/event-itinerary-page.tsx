"use client";

import { useQueries } from "@tanstack/react-query";
import { MapPinPlusIcon, ScanLineIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type { EventStop } from "@/shared/api/contract";
import { Can } from "@/shared/auth";
import { sortStops, statsOptions, stopStates, stopTime } from "@/shared/data/events";
import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Itinerary } from "@/shared/ui/itinerary";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { dayKey, formatDate, formatTime, toDateTimeInput, weekdayOf } from "@/shared/utils/format";

import { LIVE_REFRESH_MS, useAddStop, useStopsQuery } from "../api/queries";
import { useEvent } from "../components/event-layout";
import { StopDialog } from "../components/stop-dialog";
import type { StopInput } from "../types/events";

/** Days and stops of one event, with attendance at the stops that have opened. */
export function EventItineraryPage() {
  const t = useTranslations("events");
  const tCommon = useTranslations("common");
  const { event, timing, now } = useEvent();
  const query = useStopsQuery(event.id);
  const add = useAddStop(event.id);
  const stops = sortStops(query.data ?? []);
  const states = stopStates(event, stops, now);
  const opened = stops.filter((stop) => stop.requiresCheckin && states.get(stop.id) !== "todo");
  const stats = useQueries({
    queries: opened.map((stop) => ({
      ...statsOptions(event.id, stop.id),
      refetchInterval: states.get(stop.id) === "now" ? LIVE_REFRESH_MS : (false as const),
    })),
    combine: (results) => new Map(opened.map((stop, index) => [stop.id, results[index]?.data])),
  });

  const days = Object.entries(
    Object.groupBy(stops, (stop) => {
      const time = stopTime(stop);
      return time ? dayKey(time) : "";
    }),
  );
  const lastTime = stops.length ? stopTime(stops[stops.length - 1]) : event.startAt;

  async function save(values: StopInput) {
    const order = Math.max(0, ...stops.map((stop) => stop.sortOrder ?? 0)) + 1;
    await add.mutate({ values, sortOrder: order });
    toast.success(t("stopAdded"));
  }
  const addButton =
    timing === "done" ? null : (
      <Can permission="event:update">
        <StopDialog
          initial={{ gatherAt: toDateTimeInput(lastTime) }}
          onSave={save}
          isPending={add.isPending}
          trigger={
            <Button variant="outline">
              <MapPinPlusIcon aria-hidden="true" />
              {t("stopAdd")}
            </Button>
          }
        />
      </Can>
    );

  function trailing(stop: EventStop) {
    if (!stop.requiresCheckin) return <Badge variant="neutral">{t("noCheckin")}</Badge>;
    const data = stats.get(stop.id);
    const isNow = states.get(stop.id) === "now";
    return (
      <>
        {data ? (
          <span className="text-[13px] whitespace-nowrap text-muted-foreground tabular-nums">
            {t("presentShort", { present: (data.present ?? 0) + (data.late ?? 0), total: data.total ?? 0 })}
          </span>
        ) : null}
        <Can permission="checkin:update">
          <Button asChild size="sm" variant={isNow ? "default" : "outline"}>
            <Link href={`/events/${event.code}/itinerary/${stop.id}`}>
              <ScanLineIcon aria-hidden="true" />
              {isNow ? t("checkInAction") : t("viewAttendance")}
              <span className="sr-only">: {stop.name}</span>
            </Link>
          </Button>
        </Can>
      </>
    );
  }

  return (
    <Panel>
      <PanelHeader
        title={t("tabItinerary")}
        description={t("itineraryHint")}
        actions={stops.length ? addButton : undefined}
      />
      <QueryState query={query} rows={5}>
        {() =>
          stops.length ? (
            <PanelBody>
              <Itinerary
                days={days.map(([date, list], index) => ({
                  id: date || "none",
                  title: date ? t("dayTitle", { day: index + 1 }) : t("noTime"),
                  detail: date ? `${tCommon(`weekday_${weekdayOf(date) as 0}`)}, ${formatDate(date)}` : undefined,
                  stops: (list ?? []).map((stop) => ({
                    id: String(stop.id),
                    time: formatTime(stopTime(stop)),
                    title: stop.name,
                    detail: stop.address ?? undefined,
                    state: states.get(stop.id) ?? "todo",
                    minor: !stop.requiresCheckin,
                    trailing: trailing(stop),
                  })),
                }))}
              />
            </PanelBody>
          ) : (
            <EmptyState title={t("noStops")} description={t("noStopsHint")} action={addButton} />
          )
        }
      </QueryState>
    </Panel>
  );
}
