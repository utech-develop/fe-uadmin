"use client";

import { useTranslations } from "next-intl";

import { useLeaveRequestsQuery } from "@/shared/data/company";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Toolbar } from "@/shared/ui/toolbar";
import { todayIso } from "@/shared/utils/format";

import { MonthPanel } from "../components/month-panel";
import { PolicyPanel } from "../components/policy-panel";
import { RequestPanel } from "../components/request-panel";
import { TodayPanel } from "../components/today-panel";
import { ATTENDANCE_FILTER_DEFAULTS } from "../types/hr";

const NO_SORT: readonly string[] = [];

export function AttendancePage() {
  const t = useTranslations("attendance");
  const requests = useLeaveRequestsQuery();
  const { params, setFilters } = useListUrlState({
    filterDefaults: ATTENDANCE_FILTER_DEFAULTS,
    sortableFields: NO_SORT,
  });
  const filters = params.filters ?? ATTENDANCE_FILTER_DEFAULTS;
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(filters.month) ? filters.month : todayIso().slice(0, 7);
  const pending = requests.data?.filter((item) => item.status === "PENDING").length;
  return (
    <>
      <Toolbar>
        <SegmentedControl
          label={t("view")}
          value={filters.view}
          onValueChange={(view) => setFilters({ view })}
          options={[
            { value: "today", label: t("today") },
            { value: "month", label: t("month") },
            { value: "requests", label: t("requests"), count: pending },
            { value: "policy", label: t("policy") },
          ]}
        />
      </Toolbar>
      {filters.view === "month" ? (
        <MonthPanel month={month} onMonthChange={(value) => setFilters({ month: value })} />
      ) : filters.view === "requests" ? (
        <RequestPanel status={filters.request} onStatusChange={(request) => setFilters({ request })} />
      ) : filters.view === "policy" ? (
        <PolicyPanel />
      ) : (
        <TodayPanel />
      )}
    </>
  );
}
