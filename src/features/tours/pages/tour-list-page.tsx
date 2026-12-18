"use client";

import { PlusIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import type { TourSummary } from "@/shared/api/contract";
import { paginate } from "@/shared/api/paginate";
import { Can } from "@/shared/auth";
import { isVerified, useCompanyQuery } from "@/shared/data/company";
import { usePublishedToursQuery } from "@/shared/data/tours";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { PageHeader } from "@/shared/ui/page-header";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { Toolbar } from "@/shared/ui/toolbar";
import { formatCurrency, formatDate, matchesText } from "@/shared/utils/format";

import { useRecentTours } from "../api/queries";
import { TOUR_FILTER_DEFAULTS, TOUR_SORT_FIELDS } from "../types/tours";

export function TourListPage() {
  const t = useTranslations("tours");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const errorMessage = useApiErrorMessage();
  const company = useCompanyQuery();
  const query = usePublishedToursQuery();
  const { recent } = useRecentTours();
  const { params, setPage, setSize, setSort, setFilters, resetFilters } = useListUrlState({
    filterDefaults: TOUR_FILTER_DEFAULTS,
    sortableFields: TOUR_SORT_FIELDS,
  });
  const { keyword, status } = params.filters ?? TOUR_FILTER_DEFAULTS;
  const search = useKeywordFilter(keyword, (value) => setFilters({ keyword: value }));

  const published = query.data ?? [];
  const drafts = recent.map((item) => item.tour).filter((tour) => !published.some((item) => item.id === tour.id));
  const groups: Record<string, TourSummary[]> = {
    "": [...drafts, ...published],
    published,
    draft: drafts,
  };
  const found = (groups[status] ?? groups[""])
    .filter((tour) => matchesText(keyword, tour.title, tour.departFrom, tour.categoryName))
    .sort((a, b) => {
      if (!params.sort) return 0;
      const { field, direction } = params.sort;
      const order =
        field === "priceFrom"
          ? (a.priceFrom ?? 0) - (b.priceFrom ?? 0)
          : field === "title"
            ? a.title.localeCompare(b.title, "vi")
            : (a.nextDeparture ?? "~").localeCompare(b.nextDeparture ?? "~");
      return direction === "asc" ? order : -order;
    });

  const columns: DataTableColumn<TourSummary>[] = [
    {
      id: "title",
      header: t("tour"),
      sortField: "title",
      cell: (tour) => (
        <div className="max-w-105 min-w-56">
          <TextLink href={`/tours/${tour.slug}`}>{tour.title}</TextLink>
          <p className="text-[13px] text-muted-foreground">
            {[tour.categoryName, tour.departFrom && t("from", { place: tour.departFrom })].filter(Boolean).join(" · ")}
          </p>
        </div>
      ),
    },
    {
      id: "duration",
      header: t("duration"),
      className: "whitespace-nowrap",
      cell: (tour) => t("days", { days: tour.durationDays ?? 0, nights: tour.durationNights ?? 0 }),
    },
    {
      id: "nextDeparture",
      header: t("nextDeparture"),
      sortField: "nextDeparture",
      className: "whitespace-nowrap tabular-nums",
      cell: (tour) => formatDate(tour.nextDeparture) || "—",
    },
    {
      id: "priceFrom",
      header: t("priceFrom"),
      sortField: "priceFrom",
      className: "text-right whitespace-nowrap tabular-nums",
      cell: (tour) => (tour.priceFrom === null ? "—" : formatCurrency(tour.priceFrom, locale)),
    },
    { id: "status", header: t("status"), cell: (tour) => <StatusBadge name="tourStatus" value={tour.status} /> },
  ];
  const hasFilter = Boolean(keyword || status);
  const canPublish = isVerified(company.data?.verifyStatus);
  const create = (
    <Can permission="tour:manage">
      {canPublish ? (
        <Button asChild>
          <Link href="/tours/new">
            <PlusIcon aria-hidden="true" />
            {t("create")}
          </Link>
        </Button>
      ) : null}
    </Can>
  );

  return (
    <>
      <PageHeader title={tPages("tours.title")} description={tPages("tours.description")} actions={create} />
      {company.data && !canPublish ? (
        <Callout
          tone="warning"
          title={t("notVerified")}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/organization/profile">{t("openProfile")}</Link>
            </Button>
          }
        >
          {t("notVerifiedHint")}
        </Callout>
      ) : null}
      {drafts.length ? <Callout tone="info">{t("draftsNote")}</Callout> : null}
      <Toolbar>
        <SegmentedControl
          label={t("status")}
          value={status}
          onValueChange={(value) => setFilters({ status: value })}
          options={[
            { value: "", label: tCommon("all"), count: groups[""].length },
            { value: "published", label: t("published"), count: published.length },
            { value: "draft", label: t("unpublished"), count: drafts.length },
          ]}
        />
        <SearchInput
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          value={search.value}
          onChange={search.onChange}
          className="sm:ml-auto sm:max-w-80"
        />
      </Toolbar>
      <DataTable
        caption={tPages("tours.title")}
        columns={columns}
        data={query.data ? paginate(found, params.page, params.size) : undefined}
        getRowId={(tour) => String(tour.id)}
        rowHref={(tour) => `/tours/${tour.slug}`}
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
            create
          )
        }
      />
    </>
  );
}
