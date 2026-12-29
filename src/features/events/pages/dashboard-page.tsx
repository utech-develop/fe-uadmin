"use client";

import { useQueries } from "@tanstack/react-query";
import {
  CheckCircle2Icon,
  FileTextIcon,
  IdCardIcon,
  ListTodoIcon,
  PlusIcon,
  ScanLineIcon,
  SendIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { TravelEvent } from "@/shared/api/contract";
import { Can } from "@/shared/auth";
import { useCurrentUser, usePermission } from "@/shared/auth/use-permission";
import { useEmployeesQuery, useLeaveRequestsQuery } from "@/shared/data/company";
import {
  eventTiming,
  participantsOptions,
  stopStates,
  stopsOptions,
  useEventsQuery,
  useForEvents,
} from "@/shared/data/events";
import { useNow } from "@/shared/hooks/use-now";
import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow, ToneIcon, type IconTone } from "@/shared/ui/item-list";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { StatGroup } from "@/shared/ui/stat-group";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { daysFromToday, formatDateTime } from "@/shared/utils/format";

import { tasksOptions, useStatsQuery, useStopsQuery } from "../api/queries";
import { eventPeriod } from "../components/event-format";
import { StopProgress } from "../components/stop-progress";
import { isTaskLate } from "../components/task-row";
import { hasTicket } from "../types/events";

/** Running event with its route of today and who is missing at the open stop. */
function LiveEvent({ event, now }: { event: TravelEvent; now: number }) {
  const t = useTranslations("events");
  const query = useStopsQuery(event.id);
  const states = stopStates(event, query.data ?? [], now);
  const current = query.data?.find((stop) => states.get(stop.id) === "now");
  const stats = useStatsQuery(event.id, current?.id, true);
  return (
    <Panel accent>
      <PanelHeader
        title={<TextLink href={`/events/${event.code}`}>{event.name}</TextLink>}
        description={current ? t("nowAt", { stop: current.name }) : eventPeriod(event)}
        badges={<StatusBadge name="eventTiming" value="live" />}
        actions={
          current ? (
            <Can permission="checkin:update">
              <Button asChild size="sm">
                <Link href={`/events/${event.code}/itinerary/${current.id}`}>
                  <ScanLineIcon aria-hidden="true" />
                  {t("openCheckIn")}
                </Link>
              </Button>
            </Can>
          ) : undefined
        }
      />
      <QueryState query={query}>
        {(stops) =>
          stops.length ? (
            <PanelBody>
              <StopProgress event={event} stops={stops} now={now} />
              {stats.data?.notChecked ? (
                <p className="font-medium text-destructive">{t("stillMissing", { count: stats.data.notChecked })}</p>
              ) : null}
            </PanelBody>
          ) : (
            <EmptyState title={t("noStops")} description={t("noStopsHint")} />
          )
        }
      </QueryState>
    </Panel>
  );
}

type Todo = {
  id: string;
  tone: IconTone;
  icon: ReactNode;
  title: string;
  detail?: string;
  href: string;
  order: string;
};

/** `/`: what is running, what leaves next and what still has to be done. */
export function DashboardPage() {
  const t = useTranslations("events");
  const tCommon = useTranslations("common");
  const { user } = useCurrentUser();
  const isOrg = user?.accountType === "org";
  const canReview = usePermission("attendance:manage");
  const now = useNow();
  const query = useEventsQuery();
  const byStart = [...(query.data ?? [])].sort((a, b) => (a.startAt ?? "").localeCompare(b.startAt ?? ""));
  const live = byStart.filter((event) => eventTiming(event, now) === "live");
  const upcoming = byStart.filter((event) => eventTiming(event, now) === "upcoming");
  const active = [...live, ...upcoming];
  const ids = active.map((event) => event.id);
  const people = useForEvents(ids, participantsOptions);
  const stops = useForEvents(ids, stopsOptions);
  const tasks = useQueries({
    queries: active.map((event) => ({ ...tasksOptions(event.id), enabled: isOrg })),
    combine: (results) =>
      active.flatMap((event, index) => (results[index]?.data ?? []).map((task) => ({ task, event }))),
  });
  const employees = useEmployeesQuery();
  const requests = useLeaveRequestsQuery();

  const peopleTotal = active.reduce((sum, event) => sum + (people.byEvent.get(event.id)?.length ?? 0), 0);
  const lateTasks = tasks.filter(({ task }) => isTaskLate(task, now));
  const pendingRequests = canReview ? (requests.data?.filter((item) => item.status === "PENDING") ?? []) : [];
  const nameOf = (id: number | null) => employees.data?.find((person) => person.id === id)?.fullName;

  const todo: Todo[] = [
    ...lateTasks.map(({ task, event }) => ({
      id: `task-${task.id}`,
      tone: "destructive" as const,
      icon: <ListTodoIcon />,
      title: t("lateTask", { title: task.title }),
      detail: [event.name, nameOf(task.assigneeId) ?? t("unassigned"), formatDateTime(task.dueAt)].join(" · "),
      href: `/events/${event.code}/phases`,
      order: `0${task.dueAt}`,
    })),
    ...(pendingRequests.length
      ? [
          {
            id: "requests",
            tone: "warning" as const,
            icon: <FileTextIcon />,
            title: t("pendingRequests", { count: pendingRequests.length }),
            detail: pendingRequests
              .slice(0, 3)
              .map((item) => nameOf(item.employeeId))
              .filter(Boolean)
              .join(", "),
            href: "/hr/attendance?view=requests",
            order: "1",
          },
        ]
      : []),
    ...upcoming.flatMap((event) => {
      const list = people.byEvent.get(event.id) ?? [];
      const lacking = list.filter((person) => !person.phone || !person.idNumber).length;
      const unsent = list.filter((person) => !hasTicket(person)).length;
      const base = { tone: "warning" as const, detail: event.name, order: `2${event.startAt}` };
      const link = `/events/${event.code}/participants`;
      return [
        ...(stops.byEvent.get(event.id)?.length === 0
          ? [
              {
                ...base,
                id: `stops-${event.id}`,
                icon: <ListTodoIcon />,
                title: t("todoStops"),
                href: `/events/${event.code}/itinerary`,
              },
            ]
          : []),
        ...(lacking
          ? [
              {
                ...base,
                id: `lack-${event.id}`,
                icon: <IdCardIcon />,
                title: t("todoInfo", { count: lacking }),
                href: `${link}?show=missing`,
              },
            ]
          : []),
        ...(unsent
          ? [
              {
                ...base,
                id: `ticket-${event.id}`,
                icon: <SendIcon />,
                title: t("todoTickets", { count: unsent }),
                href: `${link}?show=unsent`,
              },
            ]
          : []),
      ];
    }),
  ].sort((a, b) => a.order.localeCompare(b.order));

  const create = (
    <Can permission="event:create">
      <Button asChild>
        <Link href="/events/new">
          <PlusIcon aria-hidden="true" />
          {t("create")}
        </Link>
      </Button>
    </Can>
  );

  return (
    <>
      <PageHeader title={t("hello", { name: user?.name ?? "" })} description={t("helloHint")} actions={create} />
      <StatGroup
        stats={[
          { label: t("live"), value: query.data ? live.length : "–", href: "/events?timing=live" },
          {
            label: t("upcoming"),
            value: query.data ? upcoming.length : "–",
            hint: upcoming[0]?.startAt ? t("nextIn", { count: daysFromToday(upcoming[0].startAt) }) : undefined,
            href: "/events?timing=upcoming",
          },
          { label: t("people"), value: people.isPending && ids.length ? "–" : peopleTotal, hint: t("inActive") },
          {
            label: t("todo"),
            value: todo.length,
            hint: lateTasks.length ? t("lateCount", { count: lateTasks.length }) : undefined,
            hintTone: "destructive",
          },
        ]}
      />
      <PageColumns
        aside={
          <Panel>
            <PanelHeader
              title={t("upcoming")}
              count={upcoming.length}
              actions={<TextLink href="/events?timing=upcoming">{tCommon("seeAll")}</TextLink>}
            />
            <QueryState query={query}>
              {() =>
                upcoming.length ? (
                  <ItemList>
                    {upcoming.slice(0, 6).map((event) => {
                      const count = people.byEvent.get(event.id)?.length;
                      const days = event.startAt ? daysFromToday(event.startAt) : 0;
                      return (
                        <ItemRow
                          key={event.id}
                          title={event.name}
                          detail={[formatDateTime(event.startAt), count !== undefined && t("peopleCount", { count })]
                            .filter(Boolean)
                            .join(" · ")}
                          trailing={
                            <Badge variant={days <= 2 ? "warning" : "neutral"}>{t("inDays", { count: days })}</Badge>
                          }
                          href={`/events/${event.code}`}
                        />
                      );
                    })}
                  </ItemList>
                ) : (
                  <EmptyState title={t("noUpcoming")} description={t("noUpcomingHint")} />
                )
              }
            </QueryState>
          </Panel>
        }
      >
        {live.map((event) => (
          <LiveEvent key={event.id} event={event} now={now} />
        ))}
        {query.data && live.length === 0 ? (
          <Panel>
            <EmptyState
              title={query.data.length ? t("noLive") : t("empty")}
              description={query.data.length ? t("noLiveHint") : t("emptyHint")}
              action={query.data.length ? undefined : create}
            />
          </Panel>
        ) : null}
        <Panel>
          <PanelHeader title={t("todo")} count={todo.length} />
          <QueryState query={people.isPending && ids.length ? { ...query, data: undefined } : query} rows={4}>
            {() =>
              todo.length ? (
                <ItemList>
                  {todo.slice(0, 8).map((item) => (
                    <ItemRow
                      key={item.id}
                      media={<ToneIcon tone={item.tone}>{item.icon}</ToneIcon>}
                      title={item.title}
                      detail={item.detail}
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
      </PageColumns>
    </>
  );
}
