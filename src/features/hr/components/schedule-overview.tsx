"use client";

import { useTranslations } from "next-intl";

import type { Employee, LeaveRequest, Schedule } from "@/shared/api/contract";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { TextLink } from "@/shared/ui/text-link";
import { cn } from "@/shared/utils/cn";
import { formatDate, todayIso, weekdayOf } from "@/shared/utils/format";

import { clashesOn, covers, isOnLeave, lanesOf, LEAVE_PATTERN, SCHEDULE_TONES } from "./schedule-days";

const LANE = 28;

/** Four weeks at a glance: one bar per assignment, hatched days off, red days with a clash. */
export function ScheduleOverview({
  days,
  rows,
  leaves,
  onOpen,
}: {
  days: string[];
  rows: { employee: Employee; items: Schedule[] }[];
  leaves: LeaveRequest[];
  onOpen: (item: Schedule) => void;
}) {
  const t = useTranslations("schedule");
  const tCommon = useTranslations("common");
  const kindLabel = useEnumLabel("scheduleKind");
  const today = todayIso();
  return (
    <div role="region" aria-label={t("title")} tabIndex={0} className="overflow-x-auto outline-offset-[-2px]!">
      <table className="w-full min-w-300 table-fixed border-separate border-spacing-0 text-sm">
        <thead>
          <tr className="text-xs text-muted-foreground [&_th]:border-b [&_th]:py-2 [&_th]:font-medium">
            <th scope="col" className="sticky left-0 z-2 w-36 border-r bg-card px-4 text-left text-[13px] sm:w-44">
              {t("employee")}
            </th>
            {days.map((day) => (
              <th
                key={day}
                scope="col"
                aria-current={day === today ? "date" : undefined}
                className={cn(
                  "text-center",
                  weekdayOf(day) === 1 && "border-l",
                  day === today && "bg-accent text-accent-foreground",
                )}
              >
                <span className="block">{tCommon(`weekdayShort_${weekdayOf(day)}` as "weekdayShort_0")}</span>
                <span aria-hidden="true" className="block tabular-nums">
                  {day.slice(8)}
                </span>
                <span className="sr-only">{formatDate(day)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ employee, items }) => {
            const lanes = lanesOf(items);
            const height = Math.max(1, ...lanes.map((lane) => lane + 1)) * LANE + 8;
            return (
              <tr key={employee.id} className="align-top [&:not(:last-child)>*]:border-b">
                <th scope="row" className="sticky left-0 z-2 border-r bg-card px-4 py-2 text-left font-normal">
                  <TextLink href={`/hr/staff/${employee.id}`}>{employee.fullName}</TextLink>
                </th>
                {days.map((day, index) => {
                  const off = isOnLeave(leaves, employee.id, day);
                  const clash = clashesOn(items, day);
                  return (
                    <td
                      key={day}
                      style={{ height, backgroundImage: off ? LEAVE_PATTERN : undefined }}
                      className={cn(
                        "relative p-0",
                        weekdayOf(day) === 1 && "border-l",
                        clash && "bg-destructive-soft shadow-[inset_0_0_0_2px_var(--destructive)]",
                      )}
                    >
                      {off ? <span className="sr-only">{t("onLeave")}</span> : null}
                      {clash ? <span className="sr-only">{t("clashDay")}</span> : null}
                      {items.map((item, at) => {
                        const isStart = covers(item, day) && (index === 0 || !covers(item, days[index - 1]));
                        if (!isStart) return null;
                        const length = days.slice(index).filter((date) => covers(item, date)).length;
                        const name = item.eventName ?? item.title;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            title={name}
                            onClick={() => onOpen(item)}
                            style={{ top: lanes[at] * LANE + 4, width: `calc(${length * 100}% - 4px)` }}
                            className={cn(
                              "absolute left-0.5 z-1 h-6 truncate rounded-sm border-l-3 px-1.5 text-left text-xs font-medium hover:underline",
                              SCHEDULE_TONES[item.kind] ?? "border-border bg-muted",
                            )}
                          >
                            {name}
                            <span className="sr-only">
                              {" "}
                              ({kindLabel(item.kind)}, {formatDate(item.startAt)} – {formatDate(item.endAt)})
                            </span>
                          </button>
                        );
                      })}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
