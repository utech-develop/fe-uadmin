"use client";

import { useQueries } from "@tanstack/react-query";
import { DownloadIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { useCurrentUser } from "@/shared/auth/use-permission";
import { useEmployeesQuery } from "@/shared/data/company";
import {
  eventTiming,
  participantsOptions,
  sortStops,
  statsOptions,
  stopStates,
  stopsOptions,
  useEventsQuery,
  useForEvents,
} from "@/shared/data/events";
import { useNow } from "@/shared/hooks/use-now";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StackedBar } from "@/shared/ui/stacked-bar";
import { StatGroup } from "@/shared/ui/stat-group";
import { Toolbar } from "@/shared/ui/toolbar";
import { dayKey, daysFromToday, todayIso } from "@/shared/utils/format";
import { downloadXlsx } from "@/shared/utils/xlsx";

import { tasksOptions } from "../api/queries";
import { BarList } from "../components/bar-list";
import { isTaskLate } from "../components/task-row";

const RANGES = ["30", "90", "365"] as const;
type Range = (typeof RANGES)[number];
/** Below this share of people present or on time a bar is called out. */
const WEAK_RATE = 85;
const MONTHS = 6;

/** `YYYY-MM` of this month and the ones before it, oldest first. */
function recentMonths(today: string): string[] {
  const [year, month] = today.split("-").map(Number);
  return Array.from({ length: MONTHS }, (_, index) =>
    new Date(Date.UTC(year, month - MONTHS + index, 1)).toISOString().slice(0, 7),
  );
}

const percent = (part: number, total: number) => (total ? Math.round((part / total) * 1000) / 10 : 0);

/** Attendance, stops where people are late, and workload, over the events that started in the chosen period. */
export function StatsPage() {
  const t = useTranslations("events");
  const tPages = useTranslations("pages");
  const isOrg = useCurrentUser().user?.accountType === "org";
  const format = useFormatter();
  const rateText = (value: number) => `${format.number(value)}%`;
  const now = useNow(60_000);
  const [range, setRange] = useState<Range>("30");
  const query = useEventsQuery();
  const events = (query.data ?? []).filter(
    (event) =>
      ["live", "done"].includes(eventTiming(event, now)) &&
      event.startAt !== null &&
      daysFromToday(event.startAt) > -Number(range),
  );
  const ids = events.map((event) => event.id);
  const stops = useForEvents(ids, stopsOptions);
  const people = useForEvents(ids, participantsOptions);
  const tasks = useQueries({
    queries: ids.map((id) => ({ ...tasksOptions(id), enabled: isOrg })),
    combine: (results) => results.flatMap((result) => result.data ?? []),
  });
  const employees = useEmployeesQuery();

  const checked = events.flatMap((event) => {
    const list = sortStops(stops.byEvent.get(event.id) ?? []);
    const states = stopStates(event, list, now);
    // The open stop is still filling up, so it would pull the average down.
    return list
      .filter((stop) => stop.requiresCheckin && states.get(stop.id) === "past")
      .map((stop) => ({ event, stop }));
  });
  const stats = useQueries({
    queries: checked.map(({ event, stop }) => statsOptions(event.id, stop.id)),
    combine: (results) => ({
      rows: checked.flatMap(({ event, stop }, index) => {
        const data = results[index]?.data;
        if (!data?.total) return [];
        const [present, late] = [data.present ?? 0, data.late ?? 0];
        return [{ event, stop, total: data.total, came: present + late, late }];
      }),
      isPending: results.some((result) => result.isPending),
      hasError: results.some((result) => result.error),
    }),
  });

  const sum = (pick: (row: (typeof stats.rows)[number]) => number) =>
    stats.rows.reduce((all, row) => all + pick(row), 0);
  const perEvent = events.flatMap((event) => {
    const rows = stats.rows.filter((row) => row.event.id === event.id);
    if (!rows.length) return [];
    const [came, total] = [rows.reduce((all, row) => all + row.came, 0), rows.reduce((all, row) => all + row.total, 0)];
    return [{ event, rate: percent(came, total), stops: rows.length }];
  });
  const lateStops = stats.rows
    .map((row) => ({
      ...row,
      missed: row.total - row.came,
      share: percent(row.late + row.total - row.came, row.total),
    }))
    .filter((row) => row.share > 0)
    .sort((a, b) => b.share - a.share)
    .slice(0, 6);
  const load = (employees.data ?? [])
    .map((person) => {
      const own = tasks.filter((task) => task.assigneeId === person.id);
      return { person, open: own.filter((task) => task.status !== "DONE").length, total: own.length };
    })
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total);
  const peopleTotal = ids.reduce((all, id) => all + (people.byEvent.get(id)?.length ?? 0), 0);
  const lateTasks = tasks.filter((task) => isTaskLate(task, now)).length;
  const started = (query.data ?? []).filter((event) => ["live", "done"].includes(eventTiming(event, now)));
  const perMonth = recentMonths(todayIso()).map((month) => ({
    month,
    count: started.filter((event) => event.startAt !== null && dayKey(event.startAt).startsWith(month)).length,
  }));
  const monthPanel = (
    <Panel>
      <PanelHeader title={t("eventsByMonth")} description={t("eventsByMonthHint", { count: MONTHS })} />
      <PanelBody>
        <BarList
          label={t("eventsByMonth")}
          max={Math.max(1, ...perMonth.map((row) => row.count))}
          bars={perMonth.map(({ month, count }) => ({
            id: month,
            label: t("monthOf", { month: month.slice(5), year: month.slice(0, 4) }),
            value: count,
            valueText: t("eventCount", { count }),
          }))}
        />
      </PanelBody>
    </Panel>
  );
  const isLoading = ids.length > 0 && (stops.isPending || people.isPending || stats.isPending);

  return (
    <>
      <PageHeader
        title={tPages("stats.title")}
        description={tPages("stats.description")}
        actions={
          stats.rows.length ? (
            <Button
              variant="outline"
              onClick={() =>
                downloadXlsx(t("statsExportName"), [
                  [t("event"), t("stop"), t("people"), t("here"), t("lateArrivals"), t("rate")],
                  ...stats.rows.map((row) => [
                    ...[row.event.name, row.stop.name, row.total, row.came, row.late],
                    percent(row.came, row.total),
                  ]),
                ])
              }
            >
              <DownloadIcon aria-hidden="true" />
              {t("exportExcel")}
            </Button>
          ) : undefined
        }
      />
      <Toolbar>
        <SegmentedControl<Range>
          label={t("period")}
          value={range}
          onValueChange={setRange}
          options={RANGES.map((value) => ({ value, label: t("lastDays", { count: Number(value) }) }))}
        />
      </Toolbar>
      {stats.hasError || stops.error ? <Callout tone="warning">{t("someMissing")}</Callout> : null}
      <QueryState query={isLoading ? { ...query, data: undefined } : query} rows={6}>
        {() =>
          events.length === 0 ? (
            <>
              <Panel>
                <EmptyState title={t("statsEmpty")} description={t("statsEmptyHint")} />
              </Panel>
              {monthPanel}
            </>
          ) : (
            <>
              <StatGroup
                stats={[
                  { label: t("statEvents"), value: events.length },
                  { label: t("people"), value: peopleTotal },
                  {
                    label: t("rate"),
                    value: stats.rows.length
                      ? rateText(
                          percent(
                            sum((row) => row.came),
                            sum((row) => row.total),
                          ),
                        )
                      : "–",
                    hint: t("overStops", { count: stats.rows.length }),
                  },
                  {
                    label: t("lateArrivals"),
                    value: sum((row) => row.late),
                    hint: t("lateShare", {
                      rate: rateText(
                        percent(
                          sum((row) => row.late),
                          sum((row) => row.came),
                        ),
                      ),
                    }),
                  },
                ]}
              />
              <PageColumns
                aside={
                  isOrg ? (
                    <Panel>
                      <PanelHeader
                        title={t("workload")}
                        description={lateTasks ? t("lateCount", { count: lateTasks }) : t("workloadHint")}
                      />
                      <PanelBody>
                        {tasks.length ? (
                          <>
                            <StackedBar
                              label={t("progress")}
                              segments={[
                                {
                                  label: t("taskDone"),
                                  value: tasks.filter((task) => task.status === "DONE").length,
                                  tone: "done",
                                },
                                {
                                  label: t("taskDoing"),
                                  value: tasks.filter((task) => task.status === "DOING").length,
                                  tone: "doing",
                                },
                                {
                                  label: t("taskTodo"),
                                  value: tasks.filter((task) => task.status === "TODO").length,
                                  tone: "todo",
                                },
                              ]}
                            />
                            <BarList
                              label={t("workload")}
                              max={Math.max(...load.map((row) => row.total), 1)}
                              bars={load.map(({ person, open, total }) => ({
                                id: String(person.id),
                                label: person.fullName,
                                value: total,
                                valueText: t("taskCount", { count: total }),
                                detail: open ? t("openCount", { count: open }) : t("allDone"),
                              }))}
                            />
                          </>
                        ) : (
                          <p className="text-muted-foreground">{t("noTasks")}</p>
                        )}
                      </PanelBody>
                    </Panel>
                  ) : undefined
                }
              >
                <Panel>
                  <PanelHeader title={t("rateByEvent")} description={t("rateByEventHint")} />
                  <PanelBody>
                    {perEvent.length ? (
                      <BarList
                        label={t("rateByEvent")}
                        max={100}
                        bars={perEvent.map(({ event, rate, stops: count }) => ({
                          id: String(event.id),
                          label: event.name,
                          value: rate,
                          valueText: rateText(rate),
                          isWeak: rate < WEAK_RATE,
                          detail: [t("overStops", { count }), rate < WEAK_RATE && t("weakRate", { rate: WEAK_RATE })]
                            .filter(Boolean)
                            .join(" · "),
                          href: `/events/${event.code}`,
                        }))}
                      />
                    ) : (
                      <p className="text-muted-foreground">{t("noAttendanceYet")}</p>
                    )}
                  </PanelBody>
                </Panel>
                <Panel>
                  <PanelHeader title={t("lateStops")} description={t("lateStopsHint")} />
                  <PanelBody>
                    {lateStops.length ? (
                      <BarList
                        label={t("lateStops")}
                        max={100}
                        bars={lateStops.map(({ event, stop, late, missed, share }) => ({
                          id: String(stop.id),
                          label: stop.name,
                          value: share,
                          valueText: rateText(share),
                          isWeak: share > 100 - WEAK_RATE,
                          detail: [event.name, t("lateMissed", { late, missed })].join(" · "),
                          href: `/events/${event.code}/itinerary/${stop.id}`,
                        }))}
                      />
                    ) : (
                      <p className="text-muted-foreground">{t("noLateStops")}</p>
                    )}
                  </PanelBody>
                </Panel>
                {monthPanel}
              </PageColumns>
            </>
          )
        }
      </QueryState>
    </>
  );
}
