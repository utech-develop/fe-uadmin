"use client";

import { useLocale, useTranslations } from "next-intl";

import type { QuoteRequest } from "@/shared/api/contract";
import { paginate } from "@/shared/api/paginate";
import { useCompanyToursQuery, useQuotesQuery } from "@/shared/data/tours";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { useNow } from "@/shared/hooks/use-now";
import { Button } from "@/shared/ui/button";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { Toolbar } from "@/shared/ui/toolbar";
import { formatCurrency, formatDate, maskPhone, matchesText, todayIso } from "@/shared/utils/format";

import { useLatestQuotations } from "../api/queries";
import {
  hoursSince,
  inQuoteView,
  QUOTE_FILTER_DEFAULTS,
  QUOTE_VIEWS,
  quoteGuests,
  type QuoteView,
} from "../types/sales";

const SORT_FIELDS: string[] = [];

/** Private groups asking for a price: answer within 24 hours, follow up until they pay the deposit. */
export function QuoteTable({ tourId }: { tourId?: number }) {
  const t = useTranslations("quotes");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const now = useNow();
  const today = todayIso();
  const errorMessage = useApiErrorMessage();
  const query = useQuotesQuery();
  const tours = useCompanyToursQuery();
  const { params, setPage, setSize, setFilters, resetFilters } = useListUrlState({
    filterDefaults: QUOTE_FILTER_DEFAULTS,
    sortableFields: SORT_FIELDS,
  });
  const { keyword } = params.filters ?? QUOTE_FILTER_DEFAULTS;
  const view = (QUOTE_VIEWS as readonly string[]).includes(params.filters?.view ?? "")
    ? (params.filters?.view as QuoteView)
    : "open";
  const search = useKeywordFilter(keyword, (value) => setFilters({ keyword: value }));
  const all = (query.data ?? []).filter((quote) => tourId === undefined || quote.tourId === tourId);
  const rows = all
    .filter((quote) => inQuoteView(quote, view))
    .filter((quote) =>
      matchesText(keyword, quote.code, quote.groupName, quote.contactName, quote.contactPhone.replace(/\s/g, "")),
    )
    // New requests first, oldest waiting on top; the rest newest first.
    .sort((a, b) =>
      a.status === "NEW" && b.status === "NEW"
        ? a.createdAt.localeCompare(b.createdAt)
        : Number(b.status === "NEW") - Number(a.status === "NEW") || b.createdAt.localeCompare(a.createdAt),
    );
  const money = (value: number) => formatCurrency(value, locale);
  const page = query.data ? paginate(rows, params.page, params.size) : undefined;
  const latest = useLatestQuotations((page?.items ?? []).filter((row) => row.status !== "NEW").map((row) => row.id));

  const tourColumn: DataTableColumn<QuoteRequest> = {
    id: "tour",
    header: t("tour"),
    cell: (quote) => {
      const tour = tours.data?.find((item) => item.id === quote.tourId);
      return (
        <div className="max-w-52 min-w-36">
          <p className="line-clamp-2">{tour?.title ?? "—"}</p>
          <p className="text-[13px] text-muted-foreground">{tour?.code}</p>
        </div>
      );
    },
  };
  const columns: DataTableColumn<QuoteRequest>[] = [
    {
      id: "group",
      header: t("group"),
      cell: (quote) => (
        <div className="max-w-64 min-w-48">
          <TextLink href={`/quotes/${quote.id}`} className="line-clamp-2">
            {quote.groupName ?? t("groupOf", { name: quote.contactName })}
          </TextLink>
          <p className="truncate text-[13px] text-muted-foreground tabular-nums">
            {quote.code} · {quote.contactName} · {maskPhone(quote.contactPhone)}
          </p>
        </div>
      ),
    },
    ...(tourId === undefined ? [tourColumn] : []),
    {
      id: "date",
      header: t("departDate"),
      className: "whitespace-nowrap tabular-nums",
      cell: (quote) => {
        const version = latest.get(quote.id);
        return (
          <>
            {formatDate(version?.departDate ?? quote.desiredDate)}
            {!version && quote.flexDays ? (
              <span className="block text-[13px] text-muted-foreground">± {t("days", { count: quote.flexDays })}</span>
            ) : null}
          </>
        );
      },
    },
    {
      id: "guests",
      header: t("guests"),
      className: "whitespace-nowrap tabular-nums",
      cell: (quote) => t("guestShort", { adults: quote.adults, children: quote.children }),
    },
    {
      id: "budget",
      header: t("budget"),
      className: "text-right whitespace-nowrap tabular-nums",
      cell: (quote) => (quote.budgetPerPax ? money(quote.budgetPerPax) : "—"),
    },
    {
      id: "quote",
      header: t("quote"),
      className: "text-right whitespace-nowrap tabular-nums",
      cell: (quote) => {
        const version = latest.get(quote.id);
        if (!version) return <span className="text-muted-foreground">—</span>;
        const isOver = quote.status === "QUOTED" && version.validUntil < today;
        return (
          <>
            <span className="font-medium">{money(version.totalAmount)}</span>
            <span className={isOver ? "block text-[13px] text-destructive" : "block text-[13px] text-muted-foreground"}>
              {isOver
                ? t("expiredOn", { date: formatDate(version.validUntil) })
                : t("versionNo", { no: version.versionNo, count: quoteGuests(quote) })}
            </span>
          </>
        );
      },
    },
    {
      id: "status",
      header: t("status"),
      cell: (quote) => {
        const hours = hoursSince(quote.createdAt, now);
        return (
          <div>
            <StatusBadge name="quoteStatus" value={quote.status} />
            {quote.status === "NEW" ? (
              <p
                className={
                  hours >= 12
                    ? "mt-0.5 text-[13px] font-medium whitespace-nowrap text-destructive"
                    : "mt-0.5 text-[13px] whitespace-nowrap text-muted-foreground"
                }
              >
                {t("waiting", { hours })}
              </p>
            ) : null}
          </div>
        );
      },
    },
  ];

  const isFiltered = Boolean(keyword) || view !== "open";
  return (
    <>
      <Toolbar>
        <SegmentedControl
          label={t("filterLabel")}
          value={view}
          onValueChange={(value) => setFilters({ view: value === "open" ? "" : value })}
          options={QUOTE_VIEWS.map((value) => ({
            value,
            label: t(`view.${value}`),
            count: all.filter((quote) => inQuoteView(quote, value)).length,
          }))}
        />
        <SearchInput
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          value={search.value}
          onChange={search.onChange}
          className="sm:ml-auto sm:max-w-96"
        />
      </Toolbar>
      <DataTable
        caption={t("caption")}
        columns={columns}
        data={page}
        getRowId={(quote) => String(quote.id)}
        rowHref={(quote) => `/quotes/${quote.id}`}
        onPageChange={setPage}
        onSizeChange={setSize}
        isLoading={query.isPending}
        error={query.error ? errorMessage(query.error) : null}
        onRetry={query.refetch}
        emptyTitle={isFiltered ? t("emptyFiltered") : t("empty")}
        emptyDescription={isFiltered ? tCommon("noMatchHint") : t("emptyHint")}
        emptyAction={
          isFiltered ? (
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
