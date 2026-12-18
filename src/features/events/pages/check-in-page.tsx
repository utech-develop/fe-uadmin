"use client";

import { ScanLineIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import type { EventStop, TravelEvent } from "@/shared/api/contract";
import { eventTiming, sortStops, stopStates, stopTime, useEventsQuery } from "@/shared/data/events";
import { useNow } from "@/shared/hooks/use-now";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { OptionCards } from "@/shared/ui/option-card";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody } from "@/shared/ui/panel";
import { TextLink } from "@/shared/ui/text-link";
import { formatTime } from "@/shared/utils/format";

import { useStopsQuery } from "../api/queries";
import { CheckInBoard } from "../components/check-in-board";
import { EventPicker } from "../components/event-picker";

function StopPicker({ event, now }: { event: TravelEvent; now: number }) {
  const t = useTranslations("events");
  const [picked, setPicked] = useState("");
  const query = useStopsQuery(event.id);
  return (
    <QueryState query={query} rows={6}>
      {(data: EventStop[]) => {
        const states = stopStates(event, data, now);
        const stops = sortStops(data).filter((stop) => stop.requiresCheckin);
        // Guides open this page on the spot: start at the stop that is open now.
        const stop =
          stops.find((item) => String(item.id) === picked) ??
          stops.find((item) => states.get(item.id) === "now") ??
          stops[0];
        if (!stop) {
          return (
            <Panel>
              <EmptyState
                title={t("noCheckinStops")}
                description={t("noStopsHint")}
                action={
                  <Button asChild variant="outline">
                    <Link href={`/events/${event.code}/itinerary`}>{t("openItinerary")}</Link>
                  </Button>
                }
              />
            </Panel>
          );
        }
        return (
          <>
            {stops.length > 1 ? (
              <OptionCards
                label={t("chooseStop")}
                value={String(stop.id)}
                onValueChange={setPicked}
                options={stops.map((item) => ({
                  value: String(item.id),
                  title: item.name,
                  detail: `${formatTime(stopTime(item))} · ${t(`stopState_${states.get(item.id) ?? "todo"}`)}`,
                }))}
              />
            ) : null}
            <CheckInBoard key={stop.id} event={event} stop={stop} state={states.get(stop.id) ?? "todo"} />
          </>
        );
      }}
    </QueryState>
  );
}

/** Shortcut for guides: goes straight to the stop that is open in the running event. */
export function CheckInPage() {
  const t = useTranslations("events");
  const tPages = useTranslations("pages");
  const now = useNow();
  const [picked, setPicked] = useState("");
  const query = useEventsQuery();
  const live = (query.data ?? []).filter((event) => eventTiming(event, now) === "live");
  const event = live.find((item) => item.code === picked) ?? live[0];
  const next = (query.data ?? [])
    .filter((item) => eventTiming(item, now) === "upcoming")
    .sort((a, b) => (a.startAt ?? "").localeCompare(b.startAt ?? ""))[0];

  return (
    <>
      <PageHeader
        title={tPages("checkIn.title")}
        description={
          event ? <TextLink href={`/events/${event.code}`}>{event.name}</TextLink> : tPages("checkIn.description")
        }
      />
      <QueryState query={query} rows={6}>
        {() =>
          event ? (
            <>
              {live.length > 1 ? (
                <Panel>
                  <PanelBody>
                    <EventPicker events={live} value={event.code ?? ""} onValueChange={setPicked} />
                  </PanelBody>
                </Panel>
              ) : null}
              <StopPicker key={event.id} event={event} now={now} />
            </>
          ) : (
            <Panel>
              <EmptyState
                icon={<ScanLineIcon strokeWidth={1.5} />}
                title={t("noLive")}
                description={next ? t("nextEvent", { name: next.name }) : t("noLiveHint")}
                action={
                  <Button asChild variant="outline">
                    <Link href={next ? `/events/${next.code}/itinerary` : "/events"}>
                      {next ? t("openItinerary") : t("backToList")}
                    </Link>
                  </Button>
                }
              />
            </Panel>
          )
        }
      </QueryState>
    </>
  );
}
