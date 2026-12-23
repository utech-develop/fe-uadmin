"use client";

import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import type { Schedule } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { useEmployeesQuery, useLeaveRequestsQuery } from "@/shared/data/company";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Panel, PanelFooter } from "@/shared/ui/panel";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { TextLink } from "@/shared/ui/text-link";
import { Toolbar, ToolbarActions } from "@/shared/ui/toolbar";
import { cn } from "@/shared/utils/cn";
import { addDays, dayKey, formatDate, formatTime, matchesText, todayIso, weekdayOf } from "@/shared/utils/format";

import { useSchedulesOfMonths } from "../api/queries";
import { PeriodNav } from "../components/period-nav";
import { covers, isOnLeave, LEAVE_PATTERN, SCHEDULE_TONES } from "../components/schedule-days";
import { AssignDialog, ScheduleDetailDialog, type AssignmentStart } from "../components/schedule-dialogs";
import { ScheduleOverview } from "../components/schedule-overview";

const SPANS = ["7", "28"] as const;
const FILTERS = ["all", "busy", "free"] as const;

const mondayOf = (date: string) => addDays(date, -((weekdayOf(date) + 6) % 7));

/** Who is busy on which day and where: people down, the days of one or four weeks across. */
export function SchedulePage() {
  const t = useTranslations("schedule");
  const tCommon = useTranslations("common");
  const kindLabel = useEnumLabel("scheduleKind");
  const canManage = usePermission("staff:manage");
  const today = todayIso();
  const thisMonday = mondayOf(today);
  const [monday, setMonday] = useState(thisMonday);
  const [span, setSpan] = useState<(typeof SPANS)[number]>("7");
  const [keyword, setKeyword] = useState("");
  const [who, setWho] = useState<(typeof FILTERS)[number]>("all");
  const [assigning, setAssigning] = useState<AssignmentStart | null>(null);
  const [opened, setOpened] = useState<Schedule | null>(null);
  const days = Array.from({ length: Number(span) }, (_, index) => addDays(monday, index));
  const employees = useEmployeesQuery();
  const schedules = useSchedulesOfMonths([...new Set(days.map((day) => day.slice(0, 7)))]);
  const leaves = useLeaveRequestsQuery().data ?? [];

  const query = {
    data: schedules.data && employees.data ? { schedules: schedules.data, employees: employees.data } : undefined,
    error: schedules.error ?? employees.error,
    refetch: () => Promise.all([schedules.refetch(), employees.refetch()]),
  };
  const rows = (query.data?.employees ?? [])
    .filter((item) => item.status === "ACTIVE" || item.status === "ON_LEAVE")
    .map((employee) => ({
      employee,
      items: (query.data?.schedules ?? [])
        .filter((item) => item.employeeId === employee.id && days.some((day) => covers(item, day)))
        .sort((a, b) => (a.startAt ?? "").localeCompare(b.startAt ?? "")),
    }))
    .sort((a, b) => a.employee.fullName.localeCompare(b.employee.fullName, "vi"));
  const groups = {
    all: rows,
    busy: rows.filter((row) => row.items.length > 0),
    free: rows.filter((row) => row.items.length === 0),
  };
  const shown = groups[who].filter(({ employee }) => matchesText(keyword, employee.fullName, employee.code));

  /** Hours of an assignment on one day; empty when it fills the whole day. */
  function hours(item: Schedule, day: string) {
    const from = dayKey(item.startAt ?? "") === day ? formatTime(item.startAt) : "";
    const to = dayKey(item.endAt ?? "") === day ? formatTime(item.endAt) : "";
    if (from && to) return `${from} – ${to}`;
    if (from) return t("fromTime", { time: from });
    return to ? t("untilTime", { time: to }) : t("allDay");
  }

  return (
    <>
      <Toolbar>
        <PeriodNav
          label={`${formatDate(days[0]).slice(0, 5)} – ${formatDate(days.at(-1))}`}
          currentLabel={t("thisWeek")}
          isCurrent={monday === thisMonday}
          onMove={(step) => setMonday(addDays(monday, step * days.length))}
          onCurrent={() => setMonday(thisMonday)}
        />
        <SegmentedControl
          label={t("span")}
          value={span}
          onValueChange={setSpan}
          options={SPANS.map((value) => ({ value, label: t(`span_${value}`) }))}
        />
        {canManage ? (
          <ToolbarActions>
            <Button onClick={() => setAssigning({ date: days.includes(today) ? today : monday })}>
              <PlusIcon aria-hidden="true" />
              {t("assign")}
            </Button>
          </ToolbarActions>
        ) : null}
      </Toolbar>
      <Toolbar>
        <SegmentedControl
          label={t("show")}
          value={who}
          onValueChange={setWho}
          options={FILTERS.map((value) => ({ value, label: t(value), count: groups[value].length }))}
        />
        <SearchInput
          label={t("searchLabel")}
          placeholder={t("searchLabel")}
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          className="sm:ml-auto sm:max-w-70"
        />
      </Toolbar>
      <QueryState query={query} rows={8}>
        {() => (
          <Panel>
            {shown.length && span === "28" ? (
              <ScheduleOverview days={days} rows={shown} leaves={leaves} onOpen={setOpened} />
            ) : shown.length ? (
              <div
                role="region"
                aria-label={t("title")}
                tabIndex={0}
                className="overflow-x-auto outline-offset-[-2px]!"
              >
                <table className="w-full min-w-230 table-fixed border-separate border-spacing-0 text-sm">
                  <thead>
                    <tr className="text-[13px] text-muted-foreground [&_th]:border-b [&_th]:py-2.5 [&_th]:font-medium">
                      <th scope="col" className="sticky left-0 z-1 w-40 border-r bg-card px-4 text-left sm:w-52">
                        {t("employee")}
                      </th>
                      {days.map((day) => (
                        <th
                          key={day}
                          scope="col"
                          aria-current={day === today ? "date" : undefined}
                          className={cn("px-2 text-left", day === today && "bg-accent text-accent-foreground")}
                        >
                          {tCommon(`weekdayShort_${weekdayOf(day)}` as "weekdayShort_0")}{" "}
                          <span className="tabular-nums">{formatDate(day).slice(0, 5)}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map(({ employee, items }) => (
                      <tr key={employee.id} className="align-top [&:not(:last-child)>*]:border-b">
                        <th
                          scope="row"
                          className="sticky left-0 z-1 border-r bg-card px-4 py-2.5 text-left font-normal"
                        >
                          <span className="flex items-center gap-2.5">
                            <InitialsAvatar name={employee.fullName} className="hidden sm:flex" />
                            <TextLink href={`/hr/staff/${employee.id}`}>{employee.fullName}</TextLink>
                          </span>
                        </th>
                        {days.map((day) => (
                          <td
                            key={day}
                            style={isOnLeave(leaves, employee.id, day) ? { backgroundImage: LEAVE_PATTERN } : undefined}
                            className="group/cell p-1.5"
                          >
                            {isOnLeave(leaves, employee.id, day) ? (
                              <p className="mb-1 w-fit rounded-sm bg-card px-1.5 text-xs text-foreground-soft">
                                {t("onLeave")}
                              </p>
                            ) : null}
                            <ul className="flex flex-col gap-1">
                              {items
                                .filter((item) => covers(item, day))
                                .map((item) => (
                                  <li key={item.id}>
                                    <button
                                      type="button"
                                      onClick={() => setOpened(item)}
                                      className={cn(
                                        "w-full rounded-sm border-l-3 px-2 py-1 text-left text-[13px] leading-snug hover:underline",
                                        SCHEDULE_TONES[item.kind] ?? "border-border bg-muted",
                                      )}
                                    >
                                      <span className="line-clamp-2 font-medium">{item.eventName ?? item.title}</span>
                                      <span className="sr-only"> ({kindLabel(item.kind)}) </span>
                                      <span className="block text-xs tabular-nums">{hours(item, day)}</span>
                                    </button>
                                  </li>
                                ))}
                            </ul>
                            {canManage && employee.status === "ACTIVE" && day >= today ? (
                              <button
                                type="button"
                                aria-label={t("assignFor", { name: employee.fullName, date: formatDate(day) })}
                                onClick={() => setAssigning({ employeeId: employee.id, date: day })}
                                className="mt-1 flex h-7 w-full items-center justify-center rounded-sm border border-dashed text-muted-foreground opacity-0 group-hover/cell:opacity-100 hover:border-primary hover:text-accent-foreground focus-visible:opacity-100 pointer-coarse:opacity-100 [&_svg]:size-4"
                              >
                                <PlusIcon aria-hidden="true" />
                              </button>
                            ) : null}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title={keyword ? tCommon("noMatch") : t(`empty_${who}`)} />
            )}
            <PanelFooter>
              <ul aria-label={t("legend")} className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-foreground-soft">
                {Object.entries(SCHEDULE_TONES).map(([kind, tone]) => (
                  <li key={kind} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className={cn("h-4 w-5 rounded-sm border-l-3", tone)} />
                    {kindLabel(kind)}
                  </li>
                ))}
                <li className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-4 w-5 rounded-sm border"
                    style={{ backgroundImage: LEAVE_PATTERN }}
                  />
                  {t("onLeave")}
                </li>
                {span === "28" ? (
                  <li className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-4 w-5 rounded-sm border-2 border-destructive bg-destructive-soft"
                    />
                    {t("clashDay")}
                  </li>
                ) : null}
              </ul>
            </PanelFooter>
          </Panel>
        )}
      </QueryState>
      {assigning ? <AssignDialog start={assigning} onClose={() => setAssigning(null)} /> : null}
      {opened ? <ScheduleDetailDialog schedule={opened} onClose={() => setOpened(null)} /> : null}
    </>
  );
}
