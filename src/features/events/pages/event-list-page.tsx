"use client";

import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

import type { TravelEvent } from "@/shared/api/contract";
import { paginate } from "@/shared/api/paginate";
import { Can } from "@/shared/auth";
import { eventTiming, useEventsQuery, type EventTiming } from "@/shared/data/events";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { useNow } from "@/shared/hooks/use-now";
import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { PageHeader } from "@/shared/ui/page-header";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { Toolbar } from "@/shared/ui/toolbar";
import { daysFromToday, formatDate, formatTime, matchesText } from "@/shared/utils/format";

import { EVENT_FILTER_DEFAULTS, EVENT_SORT_FIELDS } from "../types/events";

const TIMINGS = ["live", "upcoming", "done"] as const;
/** Running events first, then the next to leave, then the ones that ended last. */
const ORDER: Record<EventTiming, number> = { live: 0, upcoming: 1, done: 2, cancelled: 3 };

function byUrgency(now: number) {
  return (a: TravelEvent, b: TravelEvent) => {
    const [left, right] = [eventTiming(a, now), eventTiming(b, now)];
    const direction = left === "done" ? -1 : 1;
    return ORDER[left] - ORDER[right] || (a.startAt ?? "").localeCompare(b.startAt ?? "") * direction;
  };
}

export function EventListPage() {
  const t = useTranslations("events");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const kindLabel = useEnumLabel("eventKind");
  const errorMessage = useApiErrorMessage();
  const now = useNow();
  const query = useEventsQuery();
  const { params, setPage, setSize, setSort, setFilters, resetFilters } = useListUrlState({
    filterDefaults: EVENT_FILTER_DEFAULTS,
    sortableFields: EVENT_SORT_FIELDS,
  });
  const { keyword, timing } = params.filters ?? EVENT_FILTER_DEFAULTS;
  const search = useKeywordFilter(keyword, (value) => setFilters({ keyword: value }));

  const counts = useMemo(() => Object.groupBy(query.data ?? [], (event) => eventTiming(event, now)), [query.data, now]);
  const found = (query.data ?? [])
    .filter((event) => !timing || eventTiming(event, now) === timing)
    .filter((event) => matchesText(keyword, event.name, event.code, event.meetingPoint, event.contactName))
    .sort((a, b) => {
      if (!params.sort) return byUrgency(now)(a, b);
      const order =
        params.sort.field === "name"
          ? a.name.localeCompare(b.name, "vi")
          : (a.startAt ?? "").localeCompare(b.startAt ?? "");
      return params.sort.direction === "asc" ? order : -order;
    });

  const columns: DataTableColumn<TravelEvent>[] = [
    {
      id: "name",
      header: t("event"),
      sortField: "name",
      cell: (event) => (
        <div className="max-w-105 min-w-56">
          <TextLink href={`/events/${event.code}`}>{event.name}</TextLink>
          <p className="text-[13px] text-muted-foreground">
            {event.code} · {kindLabel(event.kind)}
          </p>
        </div>
      ),
    },
    {
      id: "startAt",
      header: t("time"),
      sortField: "startAt",
      cell: (event) => {
        const [from, to] = [formatDate(event.startAt), formatDate(event.endAt)];
        const days = event.startAt ? daysFromToday(event.startAt) : 0;
        return (
          <div className="whitespace-nowrap tabular-nums">
            {from === to ? from : `${from} – ${to}`}
            <p className="text-[13px] text-muted-foreground">
              {eventTiming(event, now) === "upcoming" && days > 0
                ? t("inDays", { count: days })
                : `${formatTime(event.startAt)} – ${formatTime(event.endAt)}`}
            </p>
          </div>
        );
      },
    },
    { id: "meetingPoint", header: t("meetingPoint"), cell: (event) => event.meetingPoint ?? "—" },
    {
      id: "contact",
      header: t("contact"),
      cell: (event) => event.contactName ?? <Badge variant="warning">{t("noContact")}</Badge>,
    },
    {
      id: "status",
      header: t("status"),
      cell: (event) => <StatusBadge name="eventTiming" value={eventTiming(event, now)} />,
    },
  ];
  const hasFilter = Boolean(keyword || timing);

  return (
    <>
      <PageHeader
        title={tPages("events.title")}
        description={tPages("events.description")}
        actions={
          <Can permission="event:create">
            <Button asChild>
              <Link href="/events/new">
                <PlusIcon aria-hidden="true" />
                {t("create")}
              </Link>
            </Button>
          </Can>
        }
      />
      <Toolbar>
        <SegmentedControl
          label={t("status")}
          options={[
            { value: "", label: tCommon("all"), count: query.data?.length },
            ...TIMINGS.map((value) => ({ value: value as string, label: t(value), count: counts[value]?.length ?? 0 })),
          ]}
          value={timing}
          onValueChange={(value) => setFilters({ timing: value })}
        />
        <SearchInput
          value={search.value}
          onChange={search.onChange}
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          className="sm:ml-auto sm:max-w-80"
        />
      </Toolbar>
      <DataTable
        caption={tPages("events.title")}
        columns={columns}
        data={query.data ? paginate(found, params.page, params.size) : undefined}
        getRowId={(event) => String(event.id)}
        rowHref={(event) => `/events/${event.code}`}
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
          ) : (
            <Can permission="event:create">
              <Button asChild>
                <Link href="/events/new">{t("create")}</Link>
              </Button>
            </Can>
          )
        }
      />
    </>
  );
}
