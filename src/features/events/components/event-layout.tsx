"use client";

import { BellPlusIcon, CalendarIcon, MapPinIcon, ScanLineIcon, UsersIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, use, type ReactNode } from "react";

import type { TravelEvent } from "@/shared/api/contract";
import { Can } from "@/shared/auth";
import { useCurrentUser } from "@/shared/auth/use-permission";
import { eventTiming, stopStates, type EventTiming } from "@/shared/data/events";
import { useNow } from "@/shared/hooks/use-now";
import { Link, usePathname } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { LinkTabs } from "@/shared/ui/link-tabs";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";

import { useEventByCode, useParticipantsQuery, useRemindersQuery, useStopsQuery, useTasksQuery } from "../api/queries";
import { ReminderDialog } from "./reminder-dialog";
import { eventPeriod } from "./event-format";

type EventContextValue = { event: TravelEvent; timing: EventTiming; now: number };
const EventContext = createContext<EventContextValue | null>(null);

/** The event of the detail page a tab is in. */
export function useEvent(): EventContextValue {
  const value = use(EventContext);
  if (!value) throw new Error("useEvent must be used inside EventLayout");
  return value;
}

function EventHeader() {
  const t = useTranslations("events");
  const kindLabel = useEnumLabel("eventKind");
  const { user } = useCurrentUser();
  const { event, timing, now } = useEvent();
  const stops = useStopsQuery(event.id);
  const participants = useParticipantsQuery(event.id);
  const reminders = useRemindersQuery(event.id);
  const tasks = useTasksQuery(event.id);
  const states = stopStates(event, stops.data ?? [], now);
  const liveStop = stops.data?.find((stop) => states.get(stop.id) === "now");
  const base = `/events/${event.code}`;
  // The notifications tab has the same button of its own.
  const isNotifying = usePathname() === `${base}/notifications`;
  const canNotify = !isNotifying && (timing === "live" || timing === "upcoming");

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: t("title"), href: "/events" }, { label: event.code }]}
        title={event.name}
        badges={
          <>
            <StatusBadge name="eventTiming" value={timing} />
            <Badge variant="neutral">{kindLabel(event.kind)}</Badge>
          </>
        }
        description={
          <span className="flex flex-wrap gap-x-4 gap-y-1 [&_span]:flex [&_span]:items-center [&_span]:gap-1.5 [&_svg]:size-4">
            <span>
              <CalendarIcon aria-hidden="true" />
              {eventPeriod(event)}
            </span>
            {event.meetingPoint ? (
              <span>
                <MapPinIcon aria-hidden="true" />
                {event.meetingPoint}
              </span>
            ) : null}
            {participants.data ? (
              <span>
                <UsersIcon aria-hidden="true" />
                {t("peopleCount", { count: participants.data.length })}
              </span>
            ) : null}
          </span>
        }
        actions={
          <>
            {canNotify ? (
              <Can permission="notification:send">
                <ReminderDialog
                  event={event}
                  defaults={{ timing: "now" }}
                  trigger={
                    <Button variant="outline">
                      <BellPlusIcon aria-hidden="true" />
                      {t("sendNotice")}
                    </Button>
                  }
                />
              </Can>
            ) : null}
            {liveStop ? (
              <Can permission="checkin:update">
                <Button asChild>
                  <Link href={`${base}/itinerary/${liveStop.id}`}>
                    <ScanLineIcon aria-hidden="true" />
                    {t("openCheckIn")}
                  </Link>
                </Button>
              </Can>
            ) : null}
          </>
        }
      />
      <LinkTabs
        label={event.name}
        tabs={[
          { href: base, label: t("tabOverview"), exact: true },
          ...(user?.accountType === "org"
            ? [
                {
                  href: `${base}/phases`,
                  label: t("tabPhases"),
                  count: tasks.data?.filter((task) => task.status !== "DONE").length,
                },
              ]
            : []),
          { href: `${base}/itinerary`, label: t("tabItinerary"), count: stops.data?.length },
          { href: `${base}/participants`, label: t("tabParticipants"), count: participants.data?.length },
          { href: `${base}/notifications`, label: t("tabNotifications"), count: reminders.data?.length },
        ]}
      />
    </>
  );
}

/** Heading and tabs of one event. The tabs are child routes and read the event with `useEvent`. */
export function EventLayout({ code, children }: { code: string; children: ReactNode }) {
  const t = useTranslations("events");
  const now = useNow();
  const { event, ...query } = useEventByCode(code);
  return (
    <QueryState query={query}>
      {() =>
        event ? (
          <EventContext value={{ event, timing: eventTiming(event, now), now }}>
            <EventHeader />
            {children}
          </EventContext>
        ) : (
          <Panel>
            <EmptyState
              title={t("notFound")}
              description={t("notFoundHint")}
              action={
                <Button asChild variant="outline">
                  <Link href="/events">{t("backToList")}</Link>
                </Button>
              }
            />
          </Panel>
        )
      }
    </QueryState>
  );
}
