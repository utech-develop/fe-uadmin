"use client";

import { ArrowLeftIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { sortStops, stopStates } from "@/shared/data/events";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Panel } from "@/shared/ui/panel";

import { useStopsQuery } from "../api/queries";
import { CheckInBoard } from "../components/check-in-board";
import { useEvent } from "../components/event-layout";

/** Check-in at one stop, with links to the stops before and after it. */
export function EventStopPage({ stopId }: { stopId: string }) {
  const t = useTranslations("events");
  const { event, now } = useEvent();
  const query = useStopsQuery(event.id);
  const base = `/events/${event.code}/itinerary`;
  return (
    <QueryState query={query} rows={6}>
      {(data) => {
        const stops = sortStops(data);
        const stop = stops.find((item) => String(item.id) === stopId);
        if (!stop) {
          return (
            <Panel>
              <EmptyState
                title={t("stopNotFound")}
                action={
                  <Button asChild variant="outline">
                    <Link href={base}>{t("backToItinerary")}</Link>
                  </Button>
                }
              />
            </Panel>
          );
        }
        const list = stops.filter((item) => item.requiresCheckin || item === stop);
        const index = list.indexOf(stop);
        const [previous, next] = [list[index - 1], list[index + 1]];
        return (
          <div className="flex flex-col gap-4">
            <nav aria-label={t("stopNav")} className="flex flex-wrap items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href={base}>
                  <ArrowLeftIcon aria-hidden="true" />
                  {t("backToItinerary")}
                </Link>
              </Button>
              <span className="ml-auto flex flex-wrap gap-2">
                {previous ? (
                  <Button asChild variant="outline" size="sm">
                    <Link href={`${base}/${previous.id}`}>
                      <ChevronLeftIcon aria-hidden="true" />
                      {previous.name}
                    </Link>
                  </Button>
                ) : null}
                {next ? (
                  <Button asChild variant="outline" size="sm">
                    <Link href={`${base}/${next.id}`}>
                      {next.name}
                      <ChevronRightIcon aria-hidden="true" />
                    </Link>
                  </Button>
                ) : null}
              </span>
            </nav>
            <CheckInBoard
              key={stop.id}
              event={event}
              stop={stop}
              state={stopStates(event, stops, now).get(stop.id) ?? "todo"}
            />
          </div>
        );
      }}
    </QueryState>
  );
}
