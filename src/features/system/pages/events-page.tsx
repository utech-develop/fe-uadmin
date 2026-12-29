"use client";

import { useTranslations } from "next-intl";

import type { AdminEvent } from "@/shared/api/contract";
import { paginate } from "@/shared/api/paginate";
import { eventTiming } from "@/shared/data/events";
import { SampleDataNotice } from "@/shared/data/sample-data-notice";
import { isMissingEndpoint, useAdminEventsQuery } from "@/shared/data/system";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { useNow } from "@/shared/hooks/use-now";
import { Button } from "@/shared/ui/button";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { EventTimingBadge } from "@/shared/ui/event-timing-badge";
import { PageHeader } from "@/shared/ui/page-header";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { TextLink } from "@/shared/ui/text-link";
import { Toolbar } from "@/shared/ui/toolbar";
import { matchesText } from "@/shared/utils/format";

import { EventLookupDialog } from "../components/event-lookup-dialog";
import { NotConnected } from "../components/not-connected";
import { EVENT_FILTER_DEFAULTS, EVENT_SORT_FIELDS, EVENT_TIMINGS, eventDates } from "../types/system";

function EventTable() {
  const t = useTranslations("system.events");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const errorMessage = useApiErrorMessage();
  const timingLabel = useEnumLabel("eventTiming");
  const now = useNow();
  const query = useAdminEventsQuery();
  const { params, setPage, setSize, setSort, setFilters, resetFilters } = useListUrlState({
    filterDefaults: EVENT_FILTER_DEFAULTS,
    sortableFields: EVENT_SORT_FIELDS,
  });
  const { keyword, timing } = params.filters ?? EVENT_FILTER_DEFAULTS;
  const search = useKeywordFilter(keyword, (value) => setFilters({ keyword: value }));
  if (isMissingEndpoint(query.error)) return <NotConnected />;

  const { field, direction } = params.sort ?? { field: "startAt", direction: "desc" };
  const found = (query.data ?? [])
    .filter((item) => !timing || eventTiming(item, now) === timing)
    .filter((item) => matchesText(keyword, item.name, item.code, item.ownerName))
    .sort((a, b) => {
      const order =
        field === "name"
          ? a.name.localeCompare(b.name, "vi")
          : field === "participants"
            ? a.participants - b.participants
            : (a.startAt ?? "").localeCompare(b.startAt ?? "");
      return direction === "asc" ? order : -order;
    });

  const columns: DataTableColumn<AdminEvent>[] = [
    {
      id: "name",
      header: t("event"),
      sortField: "name",
      cell: (item) => (
        <div className="min-w-56">
          <p className="font-medium">{item.name}</p>
          <p className="text-[13px] text-muted-foreground">{item.code}</p>
        </div>
      ),
    },
    {
      id: "owner",
      header: t("owner"),
      cell: (item) => (
        <div className="min-w-44">
          {item.ownerName ? (
            <TextLink
              href={item.companyId ? `/admin/organizations/${item.companyId}` : `/admin/accounts/${item.ownerUserId}`}
            >
              {item.ownerName}
            </TextLink>
          ) : (
            "—"
          )}
          <p className="text-[13px] text-muted-foreground">
            {t(item.companyId ? "ownerOrganization" : "ownerPersonal")}
          </p>
        </div>
      ),
    },
    {
      id: "startAt",
      header: t("time"),
      sortField: "startAt",
      className: "whitespace-nowrap tabular-nums",
      cell: eventDates,
    },
    {
      id: "participants",
      header: t("participants"),
      sortField: "participants",
      className: "text-right tabular-nums",
      cell: (item) => item.participants,
    },
    {
      id: "status",
      header: t("status"),
      cell: (item) => <EventTimingBadge event={item} now={now} />,
    },
  ];
  const hasFilter = Boolean(keyword || timing);

  return (
    <>
      <Toolbar className="justify-between">
        <SegmentedControl
          label={t("filterLabel")}
          value={timing}
          onValueChange={(value) => setFilters({ timing: value })}
          options={[
            { value: "", label: tCommon("all"), count: query.data?.length },
            ...EVENT_TIMINGS.map((value) => ({
              value: value as string,
              label: timingLabel(value),
              count: query.data?.filter((item) => eventTiming(item, now) === value).length,
            })),
          ]}
        />
        <SearchInput
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          value={search.value}
          onChange={search.onChange}
          className="sm:max-w-80"
        />
      </Toolbar>
      <DataTable
        caption={tPages("adminEvents.title")}
        columns={columns}
        data={query.data ? paginate(found, params.page, params.size) : undefined}
        getRowId={(item) => String(item.id)}
        sort={params.sort}
        onSortChange={setSort}
        onPageChange={setPage}
        onSizeChange={setSize}
        isLoading={query.isPending}
        error={query.error ? errorMessage(query.error) : null}
        onRetry={query.refetch}
        emptyTitle={hasFilter ? tCommon("noMatch") : t("empty")}
        emptyDescription={hasFilter ? tCommon("noMatchHint") : t("emptyHint")}
        emptyAction={
          hasFilter ? (
            <Button
              variant="outline"
              onClick={() => {
                search.clear();
                resetFilters();
              }}
            >
              {tCommon("clearFilters")}
            </Button>
          ) : undefined
        }
      />
    </>
  );
}

/** Events of every organisation and person, read only (SYS-4.3-03). */
export function SystemEventsPage() {
  const tPages = useTranslations("pages");
  return (
    <>
      <PageHeader
        title={tPages("adminEvents.title")}
        description={tPages("adminEvents.description")}
        actions={<EventLookupDialog />}
      />
      <SampleDataNotice path="admin/events" content="events" />
      <EventTable />
    </>
  );
}
