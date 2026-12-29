"use client";

import { PencilIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import type { AttendanceSheet, Employee } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { useEmployeesQuery } from "@/shared/data/company";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { SearchInput } from "@/shared/ui/search-input";
import { StatGroup } from "@/shared/ui/stat-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { TextLink } from "@/shared/ui/text-link";
import { formatDate, formatTime, matchesText, todayIso } from "@/shared/utils/format";

import { useClock, useTodayAttendanceQuery } from "../api/queries";
import { CorrectionDialog, type CorrectionTarget } from "./correction-dialog";
import { WorkMarkBadge } from "./work-mark";

type Row = { employee: Employee; sheet?: AttendanceSheet };

/** Clocked in and still at work. The backend keeps such a day as absent (V) until the person clocks out. */
const isWorking = (sheet?: AttendanceSheet) => Boolean(sheet?.checkInAt && !sheet.checkOutAt && sheet.source === "APP");

export function TodayPanel() {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const sourceLabel = useEnumLabel("attendanceSource");
  const canManage = usePermission("attendance:manage");
  const sheets = useTodayAttendanceQuery();
  const employees = useEmployeesQuery();
  const clock = useClock();
  const [keyword, setKeyword] = useState("");
  const [target, setTarget] = useState<CorrectionTarget | null>(null);
  const today = todayIso();

  const query = {
    data: sheets.data && employees.data ? { sheets: sheets.data, employees: employees.data } : undefined,
    error: sheets.error ?? employees.error,
    refetch: () => Promise.all([sheets.refetch(), employees.refetch()]),
  };

  return (
    <QueryState query={query} rows={6}>
      {(data) => {
        const byEmployee = new Map(data.sheets.map((sheet) => [sheet.employeeId, sheet]));
        // Somebody on leave still counts when the day already has a mark for them.
        const rows: Row[] = data.employees
          .filter((item) => item.status === "ACTIVE" || byEmployee.has(item.id))
          .map((employee) => ({ employee, sheet: byEmployee.get(employee.id) }))
          .sort(
            (a, b) =>
              Number(Boolean(a.sheet)) - Number(Boolean(b.sheet)) ||
              a.employee.fullName.localeCompare(b.employee.fullName, "vi"),
          );
        const markOf = (sheet: AttendanceSheet) => (isWorking(sheet) && sheet.mark === "V" ? "X" : (sheet.mark ?? ""));
        const count = (...marks: string[]) => data.sheets.filter((sheet) => marks.includes(markOf(sheet))).length;
        const missing = rows.filter((row) => !row.sheet).length;
        const found = rows.filter(({ employee }) => matchesText(keyword, employee.fullName, employee.code));
        return (
          <>
            <StatGroup
              stats={[
                { label: t("present"), value: count("X", "H", "M"), hint: t("ofPeople", { count: rows.length }) },
                { label: t("late"), value: count("M") },
                { label: t("onTour"), value: count("T") },
                { label: t("absent"), value: count("P", "V"), hint: t("absentHint", { count: count("V") }) },
                {
                  label: t("notYet"),
                  value: missing,
                  hint: missing ? t("notYetHint") : undefined,
                  hintTone: "destructive",
                },
              ]}
            />
            <Panel>
              <PanelHeader
                title={t("todayTitle", { date: formatDate(today) })}
                count={found.length}
                actions={
                  <SearchInput
                    label={t("searchLabel")}
                    placeholder={t("searchLabel")}
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    className="w-60"
                  />
                }
              />
              {found.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("employee")}</TableHead>
                      <TableHead>{t("checkIn")}</TableHead>
                      <TableHead>{t("checkOut")}</TableHead>
                      <TableHead>{t("mark")}</TableHead>
                      <TableHead>{t("source")}</TableHead>
                      {canManage ? (
                        <TableHead>
                          <span className="sr-only">{tCommon("actions")}</span>
                        </TableHead>
                      ) : null}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {found.map(({ employee, sheet }) => (
                      <TableRow key={employee.id}>
                        <TableCell>
                          <TextLink href={`/hr/staff/${employee.id}`}>{employee.fullName}</TextLink>
                          <p className="text-[13px] text-muted-foreground">{employee.code}</p>
                        </TableCell>
                        <TableCell className="tabular-nums">{formatTime(sheet?.checkInAt) || "—"}</TableCell>
                        <TableCell className="tabular-nums">{formatTime(sheet?.checkOutAt) || "—"}</TableCell>
                        <TableCell>
                          {sheet?.mark === "V" && isWorking(sheet) ? (
                            <Badge variant="live">{t("working")}</Badge>
                          ) : sheet?.mark ? (
                            <WorkMarkBadge mark={sheet.mark} />
                          ) : (
                            <span className="text-destructive">{t("notYet")}</span>
                          )}
                        </TableCell>
                        <TableCell className="text-foreground-soft">
                          {sheet?.source ? sourceLabel(sheet.source) : "—"}
                        </TableCell>
                        {canManage ? (
                          <TableCell className="text-right whitespace-nowrap">
                            {employee.status === "ACTIVE" && (!sheet || isWorking(sheet)) ? (
                              <Button
                                variant="outline"
                                size="xs"
                                className="mr-1.5"
                                disabled={clock.isPending}
                                aria-label={t(sheet ? "clockOutFor" : "clockInFor", { name: employee.fullName })}
                                onClick={() =>
                                  void clock
                                    .run(
                                      { employeeId: employee.id, action: sheet ? "OUT" : "IN" },
                                      t(sheet ? "clockedOut" : "clockedIn", { name: employee.fullName }),
                                    )
                                    .catch(() => undefined)
                                }
                              >
                                {t(sheet ? "clockOut" : "clockIn")}
                              </Button>
                            ) : null}
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={t("correctFor", { name: employee.fullName })}
                              onClick={() =>
                                setTarget({
                                  employeeId: employee.id,
                                  fullName: employee.fullName,
                                  workDate: today,
                                  mark: sheet?.mark ?? null,
                                })
                              }
                            >
                              <PencilIcon aria-hidden="true" />
                            </Button>
                          </TableCell>
                        ) : null}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <EmptyState title={keyword ? tCommon("noMatch") : t("noEmployees")} />
              )}
            </Panel>
            {target ? <CorrectionDialog target={target} onClose={() => setTarget(null)} /> : null}
          </>
        );
      }}
    </QueryState>
  );
}
