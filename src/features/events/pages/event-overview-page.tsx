"use client";

import {
  CheckCircle2Icon,
  IdCardIcon,
  ListTodoIcon,
  MapPinIcon,
  PhoneOffIcon,
  SendIcon,
  UsersIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { useCurrentUser } from "@/shared/auth/use-permission";
import { sortStops, stopStates, stopTime } from "@/shared/data/events";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { Button } from "@/shared/ui/button";
import { DescriptionList } from "@/shared/ui/description-list";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow, ToneIcon, type IconTone } from "@/shared/ui/item-list";
import { PageColumns } from "@/shared/ui/page-columns";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { PhoneLink } from "@/shared/ui/phone-link";
import { StatGroup } from "@/shared/ui/stat-group";
import { TextLink } from "@/shared/ui/text-link";
import { Link } from "@/shared/i18n/navigation";
import { formatDateTime } from "@/shared/utils/format";

import { useParticipantsQuery, useRemindersQuery, useStatsQuery, useStopsQuery, useTasksQuery } from "../api/queries";
import { useEvent } from "../components/event-layout";
import { MissingPanel } from "../components/missing-panel";
import { StopProgress } from "../components/stop-progress";
import { isTaskLate } from "../components/task-row";
import { hasTicket } from "../types/events";

type Todo = { id: string; tone: IconTone; icon: ReactNode; title: string; href: string };

/** What the organiser needs to know about one event at a glance, and what is still missing. */
export function EventOverviewPage() {
  const t = useTranslations("events");
  const kindLabel = useEnumLabel("eventKind");
  const isOrg = useCurrentUser().user?.accountType === "org";
  const { event, timing, now } = useEvent();
  const base = `/events/${event.code}`;
  const stopsQuery = useStopsQuery(event.id);
  const participants = useParticipantsQuery(event.id);
  const tasks = useTasksQuery(event.id);
  const reminders = useRemindersQuery(event.id);

  const stops = sortStops(stopsQuery.data ?? []);
  const states = stopStates(event, stops, now);
  const checkStops = stops.filter((stop) => stop.requiresCheckin);
  const focus =
    checkStops.find((stop) => states.get(stop.id) === "now") ??
    checkStops.filter((stop) => states.get(stop.id) === "past").at(-1);
  const stats = useStatsQuery(event.id, focus?.id, timing === "live");
  const people = participants.data ?? [];
  const present = (stats.data?.present ?? 0) + (stats.data?.late ?? 0);
  const openTasks = tasks.data?.filter((task) => task.status !== "DONE") ?? [];
  const late = openTasks.filter((task) => isTaskLate(task, now)).length;

  const noId = people.filter((person) => !person.idNumber).length;
  const noPhone = people.filter((person) => !person.phone).length;
  const unsent = people.filter((person) => !hasTicket(person)).length;
  const isOpen = timing !== "done" && timing !== "cancelled";
  const isLoaded = Boolean(stopsQuery.data && participants.data && tasks.data);
  const todo: Todo[] = [
    stops.length === 0 && {
      id: "stops",
      tone: "warning" as const,
      icon: <MapPinIcon />,
      title: t("todoStops"),
      href: `${base}/itinerary`,
    },
    people.length === 0 && {
      id: "people",
      tone: "warning" as const,
      icon: <UsersIcon />,
      title: t("todoPeople"),
      href: `${base}/participants`,
    },
    late > 0 && {
      id: "late",
      tone: "destructive" as const,
      icon: <ListTodoIcon />,
      title: t("todoLate", { count: late }),
      href: `${base}/phases`,
    },
    noPhone > 0 && {
      id: "phone",
      tone: "warning" as const,
      icon: <PhoneOffIcon />,
      title: t("todoPhone", { count: noPhone }),
      href: `${base}/participants?show=missing`,
    },
    noId > 0 && {
      id: "id",
      tone: "warning" as const,
      icon: <IdCardIcon />,
      title: t("todoId", { count: noId }),
      href: `${base}/participants?show=missing`,
    },
    unsent > 0 && {
      id: "tickets",
      tone: "info" as const,
      icon: <SendIcon />,
      title: t("todoTickets", { count: unsent }),
      href: `${base}/participants?show=unsent`,
    },
  ].filter((item) => item !== false);
  const nextReminder = reminders.data
    ?.filter((item) => item.status === "SCHEDULED")
    .sort((a, b) => (a.scheduledAt ?? "").localeCompare(b.scheduledAt ?? ""))[0];

  return (
    <>
      <StatGroup
        stats={[
          { label: t("people"), value: participants.data?.length ?? "–", href: `${base}/participants` },
          focus
            ? {
                label: t("presentAt", { stop: focus.name }),
                value: stats.data ? `${present}/${stats.data.total ?? 0}` : "–",
                hint: stats.data?.notChecked ? t("stillMissing", { count: stats.data.notChecked }) : undefined,
                hintTone: timing === "live" ? ("destructive" as const) : undefined,
                href: `${base}/itinerary/${focus.id}`,
              }
            : { label: t("checkinStops"), value: checkStops.length, href: `${base}/itinerary` },
          ...(isOrg
            ? [
                {
                  label: t("openTasks"),
                  value: tasks.data ? openTasks.length : "–",
                  hint: late ? t("lateCount", { count: late }) : undefined,
                  hintTone: "destructive" as const,
                  href: `${base}/phases`,
                },
              ]
            : []),
          {
            label: t("ticketsSentStat"),
            value: participants.data ? `${people.length - unsent}/${people.length}` : "–",
            href: `${base}/participants?show=unsent`,
          },
        ]}
      />
      <PageColumns
        aside={
          <Panel>
            <PanelHeader title={t("info")} />
            <PanelBody>
              <DescriptionList
                items={[
                  { label: t("kind"), value: kindLabel(event.kind) },
                  { label: t("startAt"), value: formatDateTime(event.startAt) },
                  { label: t("endAt"), value: formatDateTime(event.endAt) },
                  { label: t("meetingPoint"), value: event.meetingPoint ?? "—" },
                  { label: t("contact"), value: event.contactName ?? "—" },
                  {
                    label: t("phone"),
                    value: event.contactPhone ? (
                      <PhoneLink phone={event.contactPhone} name={event.contactName ?? ""} reveal />
                    ) : (
                      "—"
                    ),
                  },
                ]}
              />
            </PanelBody>
          </Panel>
        }
      >
        <Panel accent={timing === "live"}>
          <PanelHeader
            title={timing === "live" ? t("todayRoute") : t("tabItinerary")}
            actions={<TextLink href={`${base}/itinerary`}>{t("openItinerary")}</TextLink>}
          />
          <QueryState query={stopsQuery}>
            {(data) =>
              data.length ? (
                <PanelBody>
                  <StopProgress event={event} stops={data} now={now} />
                </PanelBody>
              ) : (
                <EmptyState
                  title={t("noStops")}
                  description={t("noStopsHint")}
                  action={
                    <Button asChild variant="outline">
                      <Link href={`${base}/itinerary`}>{t("openItinerary")}</Link>
                    </Button>
                  }
                />
              )
            }
          </QueryState>
        </Panel>
        {focus && states.get(focus.id) === "now" ? <MissingPanel event={event} stop={focus} /> : null}
        {isOpen ? (
          <Panel>
            <PanelHeader title={t("todo")} count={isLoaded ? todo.length : undefined} />
            <QueryState query={{ ...participants, data: isLoaded ? todo : undefined }}>
              {(items) =>
                items.length ? (
                  <ItemList>
                    {items.map((item) => (
                      <ItemRow
                        key={item.id}
                        media={<ToneIcon tone={item.tone}>{item.icon}</ToneIcon>}
                        title={item.title}
                        href={item.href}
                      />
                    ))}
                  </ItemList>
                ) : (
                  <EmptyState
                    icon={<CheckCircle2Icon strokeWidth={1.5} />}
                    title={t("todoNone")}
                    description={t("todoNoneHint")}
                  />
                )
              }
            </QueryState>
          </Panel>
        ) : null}
        {nextReminder ? (
          <Panel>
            <PanelHeader
              title={t("nextReminder")}
              actions={<TextLink href={`${base}/notifications`}>{t("seeReminders")}</TextLink>}
            />
            <ItemList>
              <ItemRow
                media={
                  <ToneIcon>
                    <SendIcon />
                  </ToneIcon>
                }
                title={nextReminder.message}
                detail={[
                  formatDateTime(nextReminder.scheduledAt),
                  stops.find((stop) => stop.id === nextReminder.stopId)?.name,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
            </ItemList>
          </Panel>
        ) : null}
        {focus && timing === "done" ? (
          <p className="text-muted-foreground">{t("doneNote", { time: formatDateTime(stopTime(focus)) })}</p>
        ) : null}
      </PageColumns>
    </>
  );
}
