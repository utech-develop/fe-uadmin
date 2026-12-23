import type { CompanyBooking, CompanyTour, TourDeparture } from "@/shared/api/contract";
import { addDays, dayKey } from "@/shared/utils/format";

import { bookingGuests, bookingTotal, CLOSED_BOOKINGS, WON_BOOKINGS } from "./sales";

export const DASHBOARD_RANGES = [7, 30, 90] as const;
export type DashboardRange = (typeof DASHBOARD_RANGES)[number];
export const DASHBOARD_METRICS = ["revenue", "guests", "requests"] as const;
export type DashboardMetric = (typeof DASHBOARD_METRICS)[number];

/** First and last day of a period ending today; `offset` 1 is the period before. */
export function periodBounds(today: string, days: number, offset = 0) {
  const last = addDays(today, -offset * days);
  return { first: addDays(last, -(days - 1)), last };
}

const inDays = (booking: CompanyBooking, first: string, last: string) => {
  const day = booking.createdAt ? dayKey(booking.createdAt) : "";
  return day >= first && day <= last;
};

type Totals = { requests: number; won: number; revenue: number; guests: number; rate: number | null };

function totals(bookings: CompanyBooking[]): Totals {
  const won = bookings.filter((item) => WON_BOOKINGS.includes(item.status));
  const decided = won.length + bookings.filter((item) => CLOSED_BOOKINGS.includes(item.status)).length;
  return {
    requests: bookings.length,
    won: won.length,
    revenue: won.reduce((sum, item) => sum + bookingTotal(item), 0),
    guests: won.reduce((sum, item) => sum + bookingGuests(item), 0),
    rate: decided ? won.length / decided : null,
  };
}

/** Bookings made in the period, by the day they were requested, as the prototype counts them. */
export function periodStats(bookings: CompanyBooking[], today: string, days: number, offset = 0) {
  const { first, last } = periodBounds(today, days, offset);
  const rows = bookings.filter((item) => inDays(item, first, last));
  return { rows, ...totals(rows) };
}

/** Percent change, or null when there is nothing to compare with. */
export const percentChange = (current: number, previous: number) =>
  previous ? Math.round(((current - previous) / previous) * 100) : null;

export type Bucket = { first: string; last: string; value: number; previous: number; rate: number | null };

/** One value per day, or per week for 90 days, with the same bucket of the period before. */
export function metricSeries(bookings: CompanyBooking[], metric: DashboardMetric, today: string, days: number) {
  const size = days === 90 ? 7 : 1;
  const count = Math.ceil(days / size);
  const dated = bookings.map((row) => ({ row, date: row.createdAt ? dayKey(row.createdAt) : "" }));
  const between = (from: string, to: string) =>
    dated.filter(({ date }) => date >= from && date <= to).map(({ row }) => row);
  const value = (rows: CompanyBooking[]) => {
    const sum = totals(rows);
    return metric === "revenue" ? sum.revenue : metric === "guests" ? sum.guests : sum.requests;
  };
  return Array.from({ length: count }, (_, index): Bucket => {
    const last = addDays(today, -(count - 1 - index) * size);
    const first = index === 0 ? addDays(today, 1 - days) : addDays(last, -(size - 1));
    const rows = between(first, last);
    const before = between(addDays(first, -days), addDays(last, -days));
    return { first, last, value: value(rows), previous: value(before), rate: totals(rows).rate };
  });
}

/** Steps a hold goes through, counted over the bookings of the period. */
export function funnel(rows: CompanyBooking[]) {
  const reached = (statuses: string[], at?: (item: CompanyBooking) => string | null) =>
    rows.filter((item) => statuses.includes(item.status) || Boolean(at?.(item))).length;
  return {
    steps: [
      { id: "requested", count: rows.length },
      { id: "confirmed", count: reached(["CONFIRMED", "PAID", "TICKETED"], (item) => item.confirmedAt) },
      { id: "paid", count: reached(["PAID", "TICKETED"]) },
      { id: "ticketed", count: reached(["TICKETED"]) },
    ] as const,
    cancelled: rows.filter((item) => item.status === "CANCELLED").length,
    expired: rows.filter((item) => item.status === "EXPIRED").length,
  };
}

export type DashboardDeparture = TourDeparture & { tour: CompanyTour };

/** Open departures of published tours between today and `days` ahead. */
export function upcomingDepartures(
  tours: CompanyTour[],
  byTour: Map<number, TourDeparture[]>,
  today: string,
  days: number,
) {
  const until = addDays(today, days);
  return tours
    .filter((tour) => tour.status === "PUBLISHED")
    .flatMap((tour) =>
      (byTour.get(tour.id) ?? [])
        .filter(
          (item) => item.status !== "CANCELLED" && (item.departDate ?? "") >= today && (item.departDate ?? "") <= until,
        )
        .map((item) => ({ ...item, tour })),
    )
    .sort((a, b) => (a.departDate ?? "").localeCompare(b.departDate ?? ""));
}

export const fillOf = (rows: TourDeparture[]) => {
  const capacity = rows.reduce((sum, item) => sum + (item.capacity ?? 0), 0);
  const held = rows.reduce((sum, item) => sum + (item.seatsHeld ?? 0), 0);
  return { held, capacity, rate: capacity ? held / capacity : null };
};
