"use client";

import { PlusIcon, SlidersHorizontalIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import type { CompanyTour, TourDeparture } from "@/shared/api/contract";
import { paginate } from "@/shared/api/paginate";
import { Can } from "@/shared/auth";
import { isVerified, useCompanyQuery } from "@/shared/data/company";
import { useCompanyBookingsQuery, useCompanyToursQuery, useDeparturesOf, useQuotesQuery } from "@/shared/data/tours";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { useNow } from "@/shared/hooks/use-now";
import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { CoverImage } from "@/shared/ui/cover-image";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { PageHeader } from "@/shared/ui/page-header";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatGroup } from "@/shared/ui/stat-group";
import { StatusBadge } from "@/shared/ui/status-badge";
import { Toolbar, ToolbarActions } from "@/shared/ui/toolbar";
import { formatCurrency, formatDate, matchesText, todayIso } from "@/shared/utils/format";

import { countAdvanced, filterErrors, TourFilterChips, TourFilterPanel } from "../components/tour-filters";
import { hoursSince, sellsSeats, TOUR_DURATIONS, TOUR_LIST_DEFAULTS, type TourListFilters } from "../types/sales";

const SORT_FIELDS: string[] = [];
const STATUS_GROUPS: Record<string, string[]> = {
  published: ["PUBLISHED"],
  draft: ["DRAFT", "PENDING", "SUBMITTED", "REJECTED"],
  hidden: ["HIDDEN"],
};

type Row = CompanyTour & {
  upcoming: TourDeparture[];
  free: number;
  pending: number;
  price: number | null;
};

function matches(row: Row, filters: TourListFilters) {
  const errors = filterErrors(filters);
  const seatsOpen = row.upcoming.filter((item) => item.status === "OPEN");
  const freeOf = (item: TourDeparture) => (item.capacity ?? 0) - (item.seatsHeld ?? 0);
  const range = TOUR_DURATIONS[filters.duration as keyof typeof TOUR_DURATIONS];
  const days = row.durationDays ?? 0;
  return (
    (!filters.status || (STATUS_GROUPS[filters.status] ?? []).includes(row.status)) &&
    matchesText(filters.keyword, row.title, row.code, row.departFrom, ...row.destinationNames) &&
    (!filters.destination || row.destinationNames.includes(filters.destination)) &&
    (!filters.category || row.categoryName === filters.category) &&
    (!filters.from || row.departFrom === filters.from) &&
    (!filters.mode || row.saleMode === filters.mode) &&
    (!range || (days >= range[0] && days <= range[1])) &&
    (errors.price || !filters.priceMin || (row.price ?? 0) >= Number(filters.priceMin)) &&
    (errors.price || !filters.priceMax || (row.price ?? Infinity) <= Number(filters.priceMax)) &&
    (errors.date ||
      (!filters.dateFrom && !filters.dateTo) ||
      row.upcoming.some(
        (item) =>
          (!filters.dateFrom || (item.departDate ?? "") >= filters.dateFrom) &&
          (!filters.dateTo || (item.departDate ?? "") <= filters.dateTo),
      )) &&
    (!filters.seats ||
      (filters.seats === "free" && seatsOpen.some((item) => freeOf(item) > 0)) ||
      (filters.seats === "low" && seatsOpen.some((item) => freeOf(item) > 0 && freeOf(item) <= 5)) ||
      (filters.seats === "full" && row.upcoming.length > 0 && seatsOpen.every((item) => freeOf(item) <= 0)) ||
      (filters.seats === "none" && sellsSeats(row) && row.upcoming.length === 0)) &&
    (!filters.pending || row.pending > 0)
  );
}

function compare(order: string) {
  return (a: Row, b: Row) => {
    switch (order) {
      case "next":
        return (a.upcoming[0]?.departDate ?? "~").localeCompare(b.upcoming[0]?.departDate ?? "~");
      case "priceAsc":
        return (a.price ?? Infinity) - (b.price ?? Infinity);
      case "priceDesc":
        return (b.price ?? -1) - (a.price ?? -1);
      case "pending":
        return b.pending - a.pending;
      case "name":
        return a.title.localeCompare(b.title, "vi");
      default:
        return (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "");
    }
  };
}

export function TourListPage() {
  const t = useTranslations("tourList");
  const tTours = useTranslations("tours");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const now = useNow();
  const today = todayIso();
  const errorMessage = useApiErrorMessage();
  const company = useCompanyQuery();
  const query = useCompanyToursQuery();
  const bookings = useCompanyBookingsQuery();
  const quotes = useQuotesQuery();
  const tours = query.data ?? [];
  const departures = useDeparturesOf(tours.filter(sellsSeats).map((tour) => tour.id));
  const [isFiltering, setIsFiltering] = useState(false);
  const { params, setPage, setSize, setFilters, resetFilters } = useListUrlState({
    filterDefaults: TOUR_LIST_DEFAULTS,
    sortableFields: SORT_FIELDS,
  });
  const filters = params.filters ?? TOUR_LIST_DEFAULTS;
  const search = useKeywordFilter(filters.keyword, (keyword) => setFilters({ keyword }));
  const money = (value: number) => formatCurrency(value, locale);

  const pendingBookings = (bookings.data ?? []).filter((item) => item.status === "PENDING");
  const newQuotes = (quotes.data ?? []).filter((item) => item.status === "NEW");
  const rows: Row[] = tours.map((tour) => {
    const upcoming = (departures.byTour.get(tour.id) ?? [])
      .filter((item) => (item.departDate ?? "") >= today && item.status !== "CANCELLED")
      .sort((a, b) => (a.departDate ?? "").localeCompare(b.departDate ?? ""));
    return {
      ...tour,
      upcoming,
      free: upcoming
        .filter((item) => item.status === "OPEN")
        .reduce((sum, item) => sum + Math.max(0, (item.capacity ?? 0) - (item.seatsHeld ?? 0)), 0),
      pending:
        pendingBookings.filter((item) => item.tourId === tour.id).length +
        newQuotes.filter((item) => item.tourId === tour.id).length,
      price: tour.priceFrom ?? tour.referencePrice,
    };
  });
  const found = rows.filter((row) => matches(row, filters)).sort(compare(filters.order));
  const countOf = (status: string) => rows.filter((row) => (STATUS_GROUPS[status] ?? []).includes(row.status)).length;

  const live = rows.filter((row) => row.status === "PUBLISHED");
  const dates = live.flatMap((row) => row.upcoming.filter((item) => item.status === "OPEN"));
  const sortedDates = dates.map((item) => item.departDate ?? "").sort();
  const oldest = [...pendingBookings].sort((a, b) => (a.createdAt ?? "").localeCompare(b.createdAt ?? ""))[0];
  const oldestHours = oldest?.createdAt ? hoursSince(oldest.createdAt, now) : 0;
  const origins = [...new Set(tours.flatMap((tour) => (tour.departFrom ? [tour.departFrom] : [])))].sort();
  const destinations = [...new Set(tours.flatMap((tour) => tour.destinationNames))]
    .sort()
    .map((name) => ({ value: name, label: name }));
  const categories = [...new Set(tours.flatMap((tour) => (tour.categoryName ? [tour.categoryName] : [])))]
    .sort()
    .map((name) => ({ value: name, label: name }));
  const advanced = countAdvanced(filters);

  const columns: DataTableColumn<Row>[] = [
    {
      id: "tour",
      header: t("tour"),
      cell: (row) => (
        <div className="flex max-w-80 min-w-56 items-center gap-3">
          <CoverImage src={row.coverImage} alt="" className="aspect-4/3 w-12 shrink-0 rounded-md" />
          <div className="min-w-0">
            <Link href={`/tours/${row.slug}`} className="line-clamp-2 font-medium underline-offset-2 hover:underline">
              {row.title}
            </Link>
            <p className="truncate text-[13px] text-muted-foreground">
              {[
                row.code,
                row.destinationNames.join(", "),
                row.saleMode === "PRIVATE" ? t("privateOnly") : row.saleMode === "BOTH" ? t("takesPrivate") : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "duration",
      header: t("duration"),
      className: "whitespace-nowrap",
      cell: (row) => tTours("days", { days: row.durationDays ?? 0, nights: row.durationNights ?? 0 }),
    },
    {
      id: "price",
      header: t("priceFrom"),
      className: "text-right whitespace-nowrap tabular-nums",
      cell: (row) =>
        row.saleMode === "PRIVATE" ? (
          <>
            {t("byQuote")}
            {row.referencePrice ? (
              <span className="block text-[13px] text-muted-foreground">
                {t("referenceFrom", { price: money(row.referencePrice) })}
              </span>
            ) : null}
          </>
        ) : row.priceFrom === null ? (
          "—"
        ) : (
          money(row.priceFrom)
        ),
    },
    {
      id: "departures",
      header: t("departures"),
      cell: (row) =>
        !sellsSeats(row) ? (
          <div className="min-w-40">
            <p>{t("groupPicksDate")}</p>
            <p className="text-[13px] text-muted-foreground">{t("minGroup", { count: row.minGroupSize ?? 0 })}</p>
          </div>
        ) : row.upcoming.length ? (
          <div className="min-w-40">
            <p className="tabular-nums">{t("datesFree", { count: row.upcoming.length, free: row.free })}</p>
            <p className="text-[13px] text-muted-foreground tabular-nums">
              {row.upcoming
                .slice(0, 3)
                .map((item) => formatDate(item.departDate).slice(0, 5))
                .join(", ")}
              {row.upcoming.length > 3 ? "…" : ""}
            </p>
          </div>
        ) : departures.isPending ? (
          <span className="text-muted-foreground">…</span>
        ) : (
          <span className="text-muted-foreground">{t("noDates")}</span>
        ),
    },
    {
      id: "pending",
      header: t("pending"),
      className: "text-center",
      cell: (row) =>
        row.pending ? (
          <Badge variant="warning" aria-label={t("pendingCount", { count: row.pending })}>
            {row.pending}
          </Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    { id: "status", header: t("status"), cell: (row) => <StatusBadge name="tourStatus" value={row.status} /> },
  ];

  const hasFilter = Boolean(filters.keyword || filters.status || advanced);
  const canPublish = isVerified(company.data?.verifyStatus);
  const create = (
    <Can permission="tour:manage">
      <Button asChild>
        <Link href="/tours/new">
          <PlusIcon aria-hidden="true" />
          {t("create")}
        </Link>
      </Button>
    </Can>
  );

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} actions={create} />
      {company.data && !canPublish ? (
        <Callout
          tone="warning"
          title={tTours("notVerified")}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/verification">{tTours("openProfile")}</Link>
            </Button>
          }
        >
          {t("notVerifiedHint")}
        </Callout>
      ) : null}
      <StatGroup
        stats={[
          {
            label: t("statDates"),
            value: t("statDatesValue", { count: dates.length }),
            hint: dates.length
              ? t("statDatesHint", {
                  from: formatDate(sortedDates[0]),
                  to: formatDate(sortedDates.at(-1)),
                  free: live.reduce((sum, row) => sum + row.free, 0),
                })
              : t("statDatesEmpty"),
          },
          {
            label: t("statPending"),
            value: t("statPendingValue", { count: pendingBookings.length }),
            hint: pendingBookings.length ? t("statPendingHint", { hours: oldestHours }) : t("statPendingEmpty"),
            hintTone: oldestHours >= 2 ? "destructive" : "default",
            href: "/bookings",
          },
        ]}
      />
      <Toolbar>
        <SegmentedControl
          label={t("status")}
          value={filters.status}
          onValueChange={(status) => setFilters({ status })}
          options={[
            { value: "", label: tCommon("all"), count: rows.length },
            { value: "published", label: t("published"), count: countOf("published") },
            { value: "draft", label: t("drafts"), count: countOf("draft") },
            { value: "hidden", label: t("hidden"), count: countOf("hidden") },
          ]}
        />
        <ToolbarActions>
          <SearchInput
            label={t("searchLabel")}
            placeholder={t("searchPlaceholder")}
            value={search.value}
            onChange={search.onChange}
            className="w-full sm:w-64"
          />
          <Button variant="outline" aria-expanded={isFiltering} onClick={() => setIsFiltering((value) => !value)}>
            <SlidersHorizontalIcon aria-hidden="true" />
            {t("advanced")}
            {advanced ? <Badge variant="info">{advanced}</Badge> : null}
          </Button>
        </ToolbarActions>
      </Toolbar>
      {isFiltering ? (
        <TourFilterPanel
          filters={filters}
          onChange={setFilters}
          destinations={destinations}
          categories={categories}
          origins={origins}
          countFor={(draft) => rows.filter((row) => matches(row, draft)).length}
          onClose={() => setIsFiltering(false)}
        />
      ) : (
        <TourFilterChips filters={filters} onChange={setFilters} destinations={destinations} categories={categories} />
      )}
      <DataTable
        caption={t("title")}
        columns={columns}
        data={query.data ? paginate(found, params.page, params.size) : undefined}
        getRowId={(row) => String(row.id)}
        rowHref={(row) => `/tours/${row.slug}`}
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
            create
          )
        }
      />
    </>
  );
}
