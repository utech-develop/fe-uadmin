"use client";

import { CheckIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import type { CompanyBooking } from "@/shared/api/contract";
import { paginate } from "@/shared/api/paginate";
import { useCompanyBookingsQuery } from "@/shared/data/tours";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { Button } from "@/shared/ui/button";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusBadge } from "@/shared/ui/status-badge";
import { Toolbar } from "@/shared/ui/toolbar";
import { formatCurrency, formatDate, formatDateTime, maskPhone, matchesText } from "@/shared/utils/format";

import { BOOKING_FILTER_DEFAULTS, BOOKING_VIEWS, bookingTotal, inBookingView, type BookingView } from "../types/sales";
import { BookingDialog, BookingNextAction } from "./booking-dialog";

const SORT_FIELDS: string[] = [];

/** Bookings from the Unou portal: filter by step, search, open one to move it on. */
export function BookingTable({ tourId }: { tourId?: number }) {
  const t = useTranslations("sales");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const errorMessage = useApiErrorMessage();
  const query = useCompanyBookingsQuery();
  const [openCode, setOpenCode] = useState<string | null>(null);
  const { params, setPage, setSize, setFilters, resetFilters } = useListUrlState({
    filterDefaults: BOOKING_FILTER_DEFAULTS,
    sortableFields: SORT_FIELDS,
  });
  const { keyword } = params.filters ?? BOOKING_FILTER_DEFAULTS;
  const view = (BOOKING_VIEWS as readonly string[]).includes(params.filters?.view ?? "")
    ? (params.filters?.view as BookingView)
    : "REQUESTED";
  const search = useKeywordFilter(keyword, (value) => setFilters({ keyword: value }));

  const all = (query.data ?? []).filter((booking) => tourId === undefined || booking.tourId === tourId);
  const rows = all
    .filter((booking) => inBookingView(booking, view))
    .filter((booking) =>
      matchesText(keyword.replace(/\s/g, ""), booking.code, booking.contactName, booking.contactPhone),
    )
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  const opened = all.find((booking) => booking.code === openCode) ?? null;
  const money = (value: number) => formatCurrency(value, locale);

  const columns: DataTableColumn<CompanyBooking>[] = [
    {
      id: "code",
      header: t("code"),
      cell: (booking) => (
        <div className="min-w-36">
          <button
            type="button"
            onClick={() => setOpenCode(booking.code)}
            className="font-semibold tabular-nums underline-offset-2 hover:underline"
          >
            {booking.code}
          </button>
          <p className="text-[13px] text-muted-foreground tabular-nums">{formatDateTime(booking.createdAt)}</p>
        </div>
      ),
    },
    {
      id: "customer",
      header: t("customer"),
      cell: (booking) => (
        <div className="min-w-32">
          <p className="font-medium">{booking.contactName}</p>
          <p className="text-[13px] text-muted-foreground tabular-nums">{maskPhone(booking.contactPhone)}</p>
        </div>
      ),
    },
    ...(tourId === undefined
      ? [
          {
            id: "tour",
            header: t("tour"),
            cell: (booking: CompanyBooking) => (
              <div className="max-w-52 min-w-36">
                <p className="line-clamp-2">{booking.tourTitle}</p>
                <p className="text-[13px] text-muted-foreground">{booking.tourCode}</p>
              </div>
            ),
          },
        ]
      : []),
    {
      id: "date",
      header: t("departDate"),
      className: "whitespace-nowrap tabular-nums",
      cell: (booking) => formatDate(booking.departDate),
    },
    {
      id: "guests",
      header: t("guests"),
      className: "whitespace-nowrap tabular-nums",
      cell: (booking) => t("guestShort", { adults: booking.adults ?? 0, children: booking.children ?? 0 }),
    },
    {
      id: "total",
      header: t("estimate"),
      className: "text-right whitespace-nowrap tabular-nums",
      cell: (booking) => money(bookingTotal(booking)),
    },
    {
      id: "status",
      header: t("status"),
      cell: (booking) => (
        <div>
          <StatusBadge name="bookingStatus" value={booking.status} />
          {booking.status === "CONFIRMED" && booking.holdExpiresAt ? (
            <p className="mt-0.5 text-[13px] whitespace-nowrap text-muted-foreground tabular-nums">
              {t("holdShort", { time: formatDateTime(booking.holdExpiresAt) })}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      id: "actions",
      header: t("actions"),
      className: "text-right",
      cell: (booking) => <BookingNextAction booking={booking} />,
    },
  ];

  const isFiltered = Boolean(keyword) || view !== "REQUESTED";
  return (
    <>
      <Toolbar>
        <SegmentedControl
          label={t("filterLabel")}
          value={view}
          onValueChange={(value) => setFilters({ view: value === "REQUESTED" ? "" : value })}
          options={BOOKING_VIEWS.map((value) => ({
            value,
            label: t(`view.${value}`),
            count: all.filter((booking) => inBookingView(booking, value)).length,
          }))}
        />
        <SearchInput
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          value={search.value}
          onChange={search.onChange}
          className="sm:ml-auto sm:max-w-72"
        />
      </Toolbar>
      <DataTable
        caption={t("title")}
        columns={columns}
        data={query.data ? paginate(rows, params.page, params.size) : undefined}
        getRowId={(booking) => booking.code}
        onPageChange={setPage}
        onSizeChange={setSize}
        isLoading={query.isPending}
        error={query.error ? errorMessage(query.error) : null}
        onRetry={query.refetch}
        emptyTitle={view === "REQUESTED" && !keyword ? t("emptyPending") : t("emptyFiltered")}
        emptyDescription={view === "REQUESTED" && !keyword ? t("emptyPendingHint") : tCommon("noMatchHint")}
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
          ) : (
            <CheckIcon aria-hidden="true" className="size-6 text-accent-foreground" />
          )
        }
      />
      <BookingDialog booking={opened} onClose={() => setOpenCode(null)} />
    </>
  );
}
