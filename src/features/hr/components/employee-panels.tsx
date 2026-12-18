"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import type { AttendanceSheet, Employee, EmployeeTask } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { useEventsQuery } from "@/shared/data/events";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useNow } from "@/shared/hooks/use-now";
import { Badge } from "@/shared/ui/badge";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { cn } from "@/shared/utils/cn";
import { daysOfMonth, formatDate, formatDateTime, formatTime, todayIso, weekdayOf } from "@/shared/utils/format";

import { useEmployeeTasksQuery, useMonthAttendanceQuery, useSchedulesOfMonths } from "../api/queries";
import { CorrectionDialog, type CorrectionTarget } from "./correction-dialog";
import { sumUnits } from "./month-panel";
import { addMonths, PeriodNav } from "./period-nav";
import { WorkMarkBadge, WorkMarkLegend } from "./work-mark";

const TASK_ORDER = ["DOING", "TODO", "DONE"];

/** Work given to the employee across events, unfinished first. */
export function TaskPanel({ employeeId }: { employeeId: number }) {
  const t = useTranslations("staff");
  const now = useNow();
  const query = useEmployeeTasksQuery(employeeId);
  const events = useEventsQuery();
  const isLate = (task: EmployeeTask) => task.status !== "DONE" && task.dueAt !== null && Date.parse(task.dueAt) < now;
  return (
    <Panel>
      <PanelHeader title={t("tasks")} count={query.data?.length} />
      <QueryState query={query} rows={3}>
        {(tasks) =>
          tasks.length ? (
            <ItemList>
              {[...tasks]
                .sort(
                  (a, b) =>
                    TASK_ORDER.indexOf(a.status) - TASK_ORDER.indexOf(b.status) ||
                    (a.dueAt ?? "~").localeCompare(b.dueAt ?? "~"),
                )
                .map((task) => {
                  const event = events.data?.find((item) => item.id === task.eventId);
                  return (
                    <ItemRow
                      key={task.id}
                      title={task.title}
                      detail={[event?.name, task.dueAt && t("due", { time: formatDateTime(task.dueAt) })]
                        .filter(Boolean)
                        .join(" · ")}
                      href={event ? `/events/${event.code}/phases` : undefined}
                      trailing={
                        isLate(task) ? (
                          <Badge variant="destructive">{t("overdue")}</Badge>
                        ) : (
                          <StatusBadge name="taskStatus" value={task.status} />
                        )
                      }
                    />
                  );
                })}
            </ItemList>
          ) : (
            <EmptyState title={t("noTasks")} description={t("noTasksHint")} />
          )
        }
      </QueryState>
    </Panel>
  );
}

/** Timesheet of one person as a calendar. Clicking a past day corrects it. */
export function MonthCalendar({ employee }: { employee: Employee }) {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const canManage = usePermission("attendance:manage");
  const today = todayIso();
  const currentMonth = today.slice(0, 7);
  const [month, setMonth] = useState(currentMonth);
  const [target, setTarget] = useState<CorrectionTarget | null>(null);
  const query = useMonthAttendanceQuery(month, employee.id);
  const days = daysOfMonth(month);
  /** Empty cells before the 1st, in a week that starts on Monday. */
  const offset = (weekdayOf(days[0]) + 6) % 7;
  const hours = (sheet: AttendanceSheet | undefined) =>
    [formatTime(sheet?.checkInAt), formatTime(sheet?.checkOutAt)].filter(Boolean).join(" – ");
  return (
    <Panel>
      <PanelHeader
        title={t("month")}
        description={query.data ? t("unitsOfMonth", { units: sumUnits(query.data) }) : undefined}
        actions={
          <PeriodNav
            label={t("monthLabel", { month: month.slice(5), year: month.slice(0, 4) })}
            currentLabel={t("thisMonth")}
            isCurrent={month === currentMonth}
            onMove={(step) => setMonth(addMonths(month, step))}
            onCurrent={() => setMonth(currentMonth)}
          />
        }
      />
      <QueryState query={query} rows={5}>
        {(sheets) => {
          const byDay = new Map(sheets.map((sheet) => [sheet.workDate, sheet]));
          return (
            <PanelBody>
              <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground" aria-hidden="true">
                {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                  <span key={day}>{tCommon(`weekdayShort_${day}` as "weekdayShort_0")}</span>
                ))}
              </div>
              <ul aria-label={t("month")} className="grid grid-cols-7 gap-1">
                {days.map((day, index) => {
                  const sheet = byDay.get(day);
                  const content = (
                    <>
                      <span className="text-[13px] tabular-nums">
                        <span aria-hidden="true">{Number(day.slice(8))}</span>
                        <span className="sr-only">{formatDate(day)}</span>
                      </span>
                      {sheet?.mark ? <WorkMarkBadge mark={sheet.mark} /> : <span className="size-6.5" />}
                      <span className="hidden text-[11px] text-muted-foreground tabular-nums sm:block">
                        {hours(sheet) || " "}
                      </span>
                    </>
                  );
                  const className = cn(
                    "flex w-full flex-col items-center gap-1 rounded-md border px-1 py-1.5",
                    weekdayOf(day) === 0 && "bg-muted/60",
                    day === today && "border-primary",
                    day > today && "text-muted-foreground",
                  );
                  return (
                    <li key={day} style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}>
                      {canManage && day <= today ? (
                        <button
                          type="button"
                          className={cn(className, "hover:border-primary")}
                          onClick={() =>
                            setTarget({
                              employeeId: employee.id,
                              fullName: employee.fullName,
                              workDate: day,
                              mark: sheet?.mark ?? null,
                            })
                          }
                        >
                          {content}
                        </button>
                      ) : (
                        <div className={className}>{content}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </PanelBody>
          );
        }}
      </QueryState>
      <PanelFooter>
        <WorkMarkLegend />
      </PanelFooter>
      {target ? <CorrectionDialog key={target.workDate} target={target} onClose={() => setTarget(null)} /> : null}
    </Panel>
  );
}

/** Current and coming assignments, this month and next. */
export function UpcomingPanel({ employeeId }: { employeeId: number }) {
  const t = useTranslations("staff");
  const kindLabel = useEnumLabel("scheduleKind");
  const now = useNow();
  const month = todayIso().slice(0, 7);
  const query = useSchedulesOfMonths([month, addMonths(month, 1)]);
  const rows = (query.data ?? [])
    .filter((item) => item.employeeId === employeeId && Date.parse(item.endAt ?? "") > now)
    .sort((a, b) => (a.startAt ?? "").localeCompare(b.startAt ?? ""));
  return (
    <Panel>
      <PanelHeader title={t("upcoming")} count={query.data ? rows.length : undefined} />
      <QueryState query={query} rows={2}>
        {() =>
          rows.length ? (
            <ItemList>
              {rows.map((item) => (
                <ItemRow
                  key={item.id}
                  title={item.eventName ?? item.title}
                  detail={`${formatDateTime(item.startAt)} – ${formatDateTime(item.endAt)}`}
                  trailing={<Badge variant="neutral">{kindLabel(item.kind)}</Badge>}
                />
              ))}
            </ItemList>
          ) : (
            <p className="px-4.5 py-4 text-muted-foreground">{t("noUpcoming")}</p>
          )
        }
      </QueryState>
      <PanelFooter>
        <TextLink href="/hr/schedule" className="text-[13px]">
          {t("openSchedule")}
        </TextLink>
      </PanelFooter>
    </Panel>
  );
}
