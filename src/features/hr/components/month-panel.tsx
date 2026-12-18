"use client";

import { DownloadIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import type { AttendanceSheet } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { useEmployeesQuery } from "@/shared/data/company";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Panel, PanelFooter } from "@/shared/ui/panel";
import { SearchInput } from "@/shared/ui/search-input";
import { TextLink } from "@/shared/ui/text-link";
import { Toolbar, ToolbarActions } from "@/shared/ui/toolbar";
import { cn } from "@/shared/utils/cn";
import { daysOfMonth, formatDate, matchesText, todayIso, weekdayOf } from "@/shared/utils/format";
import { downloadXlsx } from "@/shared/utils/xlsx";

import { useMonthAttendanceQuery, usePolicyQuery } from "../api/queries";
import { CorrectionDialog, type CorrectionTarget } from "./correction-dialog";
import { addMonths, PeriodNav } from "./period-nav";
import { WorkMarkBadge, WorkMarkLegend } from "./work-mark";

export const sumUnits = (sheets: readonly AttendanceSheet[]) =>
  Math.round(sheets.reduce((total, sheet) => total + (sheet.workUnits ?? 0), 0) * 100) / 100;

/** Days the company works, as `Date#getDay` numbers. The backend counts Monday as 1 and Sunday as 7. */
function useWorkdays(): Set<number> {
  const policy = usePolicyQuery();
  return new Set((policy.data?.workdays ?? "1,2,3,4,5,6").split(",").map((day) => Number(day) % 7));
}

/** Timesheet of the month: one row per person, one column per day. Clicking a past day corrects it. */
export function MonthPanel({ month, onMonthChange }: { month: string; onMonthChange: (month: string) => void }) {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const canManage = usePermission("attendance:manage");
  const employees = useEmployeesQuery();
  const sheets = useMonthAttendanceQuery(month);
  const workdays = useWorkdays();
  const [keyword, setKeyword] = useState("");
  const [target, setTarget] = useState<CorrectionTarget | null>(null);
  const today = todayIso();
  const currentMonth = today.slice(0, 7);
  const days = daysOfMonth(month);

  const query = {
    data: sheets.data && employees.data ? { sheets: sheets.data, employees: employees.data } : undefined,
    error: sheets.error ?? employees.error,
    refetch: () => Promise.all([sheets.refetch(), employees.refetch()]),
  };
  const rows = (query.data?.employees ?? [])
    .map((employee) => {
      const own = query.data?.sheets.filter((sheet) => sheet.employeeId === employee.id) ?? [];
      return { employee, own, byDay: new Map(own.map((sheet) => [sheet.workDate, sheet])) };
    })
    .filter(({ employee, own }) => employee.status === "ACTIVE" || own.length)
    .filter(({ employee }) => matchesText(keyword, employee.fullName, employee.code))
    .sort((a, b) => a.employee.fullName.localeCompare(b.employee.fullName, "vi"));

  function exportMonth() {
    downloadXlsx(t("exportName", { month }), [
      [t("code"), t("employee"), ...days.map((day) => Number(day.slice(8))), t("totalUnits")],
      ...rows.map(({ employee, own, byDay }) => [
        employee.code,
        employee.fullName,
        ...days.map((day) => byDay.get(day)?.mark ?? ""),
        sumUnits(own),
      ]),
    ]);
  }

  const sticky = "sticky left-0 z-1 bg-card";
  return (
    <>
      <Toolbar>
        <PeriodNav
          label={t("monthLabel", { month: month.slice(5), year: month.slice(0, 4) })}
          currentLabel={t("thisMonth")}
          isCurrent={month === currentMonth}
          onMove={(step) => onMonthChange(addMonths(month, step))}
          onCurrent={() => onMonthChange(currentMonth)}
        />
        <SearchInput
          label={t("searchLabel")}
          placeholder={t("searchLabel")}
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          className="sm:max-w-70"
        />
        <ToolbarActions>
          <Button variant="outline" disabled={!rows.length} onClick={exportMonth}>
            <DownloadIcon aria-hidden="true" />
            {t("export")}
          </Button>
        </ToolbarActions>
      </Toolbar>
      <QueryState query={query} rows={8}>
        {() => (
          <Panel>
            {rows.length ? (
              <div
                role="region"
                aria-label={t("month")}
                tabIndex={0}
                className="overflow-x-auto outline-offset-[-2px]!"
              >
                <table className="w-full border-separate border-spacing-0 text-sm">
                  <thead>
                    <tr className="text-xs text-muted-foreground [&_th]:border-b [&_th]:py-2 [&_th]:font-medium">
                      <th scope="col" className={cn(sticky, "min-w-44 border-r px-4 text-left")}>
                        {t("employee")}
                      </th>
                      {days.map((day) => (
                        <th
                          key={day}
                          scope="col"
                          aria-label={formatDate(day)}
                          className={cn(
                            "min-w-8.5 px-0.5 text-center",
                            !workdays.has(weekdayOf(day)) && "bg-muted",
                            day === today && "bg-accent text-accent-foreground",
                          )}
                        >
                          <span className="block text-[11px]">
                            {tCommon(`weekdayShort_${weekdayOf(day)}` as "weekdayShort_0")}
                          </span>
                          <span className="block text-foreground tabular-nums">{Number(day.slice(8))}</span>
                        </th>
                      ))}
                      <th scope="col" className="px-4 text-right whitespace-nowrap">
                        {t("totalUnits")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(({ employee, own, byDay }) => (
                      <tr key={employee.id} className="[&:not(:last-child)>*]:border-b">
                        <th scope="row" className={cn(sticky, "border-r px-4 py-2 text-left font-normal")}>
                          <TextLink href={`/hr/staff/${employee.id}`} className="whitespace-nowrap">
                            {employee.fullName}
                          </TextLink>
                        </th>
                        {days.map((day) => {
                          const mark = byDay.get(day)?.mark ?? null;
                          const badge = mark ? (
                            <WorkMarkBadge mark={mark} />
                          ) : (
                            <span className="text-muted-foreground">
                              <span aria-hidden="true">·</span>
                              <span className="sr-only">{t("noMark")}</span>
                            </span>
                          );
                          return (
                            <td
                              key={day}
                              className={cn("p-0.5 text-center", !workdays.has(weekdayOf(day)) && "bg-muted/60")}
                            >
                              {canManage && day <= today ? (
                                <button
                                  type="button"
                                  title={t("correctDay", { name: employee.fullName, date: formatDate(day) })}
                                  className="inline-flex size-7.5 items-center justify-center rounded-sm hover:ring-2 hover:ring-primary"
                                  onClick={() =>
                                    setTarget({
                                      employeeId: employee.id,
                                      fullName: employee.fullName,
                                      workDate: day,
                                      mark,
                                    })
                                  }
                                >
                                  {badge}
                                </button>
                              ) : day <= today ? (
                                badge
                              ) : null}
                            </td>
                          );
                        })}
                        <td className="px-4 text-right font-medium tabular-nums">{sumUnits(own)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title={keyword ? tCommon("noMatch") : t("noEmployees")} />
            )}
            <PanelFooter className="justify-between">
              <WorkMarkLegend />
              {canManage ? <p className="text-[13px] text-muted-foreground">{t("clickToCorrect")}</p> : null}
            </PanelFooter>
          </Panel>
        )}
      </QueryState>
      {target ? (
        <CorrectionDialog
          key={`${target.employeeId}-${target.workDate}`}
          target={target}
          onClose={() => setTarget(null)}
        />
      ) : null}
    </>
  );
}
