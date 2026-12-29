import { z } from "zod";

import type { CompanyBooking, CompanyTour, QuoteRequest, TourDeparture } from "@/shared/api/contract";
import { QUOTE_PRICE_MODES } from "@/shared/api/enums";
import { rules, type ValidationT } from "@/shared/utils/validation";

/** Booking states that brought money in. */
export const WON_BOOKINGS = ["PAID", "TICKETED"];
export const CLOSED_BOOKINGS = ["CANCELLED", "EXPIRED"];
/** Filters of the booking list, in the order of the prototype. */
export const BOOKING_VIEWS = ["REQUESTED", "CONFIRMED", "PAID", "TICKETED", "closed", "all"] as const;
export type BookingView = (typeof BOOKING_VIEWS)[number];
export const BOOKING_FILTER_DEFAULTS = { keyword: "", view: "" };
export const CANCEL_REASONS = ["customer", "unreachable", "unpaid", "departureCancelled"] as const;

export const QUOTE_VIEWS = ["open", "NEW", "QUOTED", "closed", "all"] as const;
export type QuoteView = (typeof QUOTE_VIEWS)[number];
export const QUOTE_FILTER_DEFAULTS = { keyword: "", view: "" };
export const OPEN_QUOTES = ["NEW", "QUOTED", "ACCEPTED", "DEPOSITED"];
export const QUOTE_STEPS = ["NEW", "QUOTED", "ACCEPTED", "DEPOSITED", "DONE"] as const;
export const LOST_REASONS = ["price", "competitor", "postponed", "unreachable", "date"] as const;
/** The backend no longer closes a request once the deposit is in. */
export const LOSABLE_QUOTES = ["NEW", "QUOTED", "ACCEPTED"];
/** `reason` is needed for LOST, `depositAmount` for DEPOSITED. */
export type QuoteStatusChange = {
  status: "ACCEPTED" | "DEPOSITED" | "LOST";
  reason?: string;
  depositAmount?: number;
};

export const bookingGuests = (booking: Pick<CompanyBooking, "adults" | "children">) =>
  (booking.adults ?? 0) + (booking.children ?? 0);
export const bookingTotal = (booking: CompanyBooking) =>
  booking.totalAmount ??
  (booking.adults ?? 0) * (booking.adultPrice ?? 0) + (booking.children ?? 0) * (booking.childPrice ?? 0);
export const inBookingView = (booking: CompanyBooking, view: BookingView) =>
  view === "all" || (view === "closed" ? CLOSED_BOOKINGS.includes(booking.status) : booking.status === view);

export const quoteGuests = (quote: Pick<QuoteRequest, "adults" | "children">) => quote.adults + quote.children;
/** Total of a price being written. A sent quotation carries its own `totalAmount`. */
export const inputTotal = (quote: Pick<QuoteRequest, "adults" | "children">, input: Partial<QuoteInput>) =>
  input.priceMode === "TOTAL"
    ? (input.totalAmount ?? 0)
    : quote.adults * (input.adultPrice ?? 0) + quote.children * (input.childPrice ?? 0);
/** Deposit rounded to the thousand, as the customer is asked to transfer it. */
export const depositOf = (total: number, percent: number) => Math.round((total * percent) / 100 / 1000) * 1000;
export const inQuoteView = (quote: QuoteRequest, view: QuoteView) =>
  view === "all" ||
  (view === "open"
    ? OPEN_QUOTES.includes(quote.status)
    : view === "closed"
      ? ["DONE", "LOST"].includes(quote.status)
      : quote.status === view);
/** Whole hours since a timestamp, at least one. */
export const hoursSince = (value: string, now: number) =>
  Math.max(1, Math.round((now - Date.parse(value)) / 3_600_000));

/** JOIN tours have departures; PRIVATE tours only take quotes; BOTH do both. */
export const sellsSeats = (tour: Pick<CompanyTour, "saleMode">) => tour.saleMode !== "PRIVATE";
export const takesQuotes = (tour: Pick<CompanyTour, "saleMode">) => tour.saleMode !== "JOIN";

/** Prototype labels of a departure: past, closed, full, almost full, on sale. */
export type DepartureState = "past" | "closed" | "cancelled" | "full" | "low" | "open";
export function departureState(departure: TourDeparture, today: string): DepartureState {
  if ((departure.departDate ?? "") < today) return "past";
  if (departure.status === "CANCELLED") return "cancelled";
  if (departure.status === "CLOSED") return "closed";
  const free = (departure.capacity ?? 0) - (departure.seatsHeld ?? 0);
  return free <= 0 ? "full" : free <= 5 ? "low" : "open";
}

/** Advanced filters of the tour list, all kept in the URL. */
export const TOUR_LIST_DEFAULTS = {
  keyword: "",
  status: "",
  destination: "",
  category: "",
  from: "",
  mode: "",
  duration: "",
  priceMin: "",
  priceMax: "",
  dateFrom: "",
  dateTo: "",
  seats: "",
  pending: "",
  order: "",
};
export type TourListFilters = typeof TOUR_LIST_DEFAULTS;
export const TOUR_DURATIONS = { "1": [1, 1], "2-3": [2, 3], "4-5": [4, 5], "6+": [6, 99] } as const;
export const SEAT_FILTERS = ["free", "low", "full", "none"] as const;
export const TOUR_ORDERS = ["updated", "next", "priceAsc", "priceDesc", "pending", "name"] as const;

export function createQuoteSchema(t: ValidationT, today: string, hasChildren: boolean) {
  return z
    .object({
      priceMode: z.enum(QUOTE_PRICE_MODES),
      adultPrice: rules.optionalAmount(t),
      childPrice: rules.optionalAmount(t),
      totalAmount: rules.optionalAmount(t),
      departDate: z.string().min(1, t("required")),
      validUntil: z.string().min(1, t("required")),
      depositPercent: rules.int(t, 0, 100),
      adjustments: rules.optionalText(t, 2000),
    })
    .superRefine((value, context) => {
      const issue = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
      if (value.priceMode === "TOTAL" && !(value.totalAmount && value.totalAmount >= 100_000)) {
        issue("totalAmount", t("min", { min: "100.000" }));
      }
      if (value.priceMode === "PER_PAX") {
        if (!(value.adultPrice && value.adultPrice >= 10_000)) issue("adultPrice", t("min", { min: "10.000" }));
        if (hasChildren && value.childPrice === undefined) issue("childPrice", t("required"));
      }
      if (value.departDate && value.departDate < today) issue("departDate", t("notPast"));
      if (value.validUntil && value.validUntil < today) issue("validUntil", t("notPast"));
      else if (value.validUntil && value.departDate && value.validUntil > value.departDate) {
        issue("validUntil", t("beforeDeparture"));
      }
    });
}
export type QuoteInput = z.infer<ReturnType<typeof createQuoteSchema>>;

export const createDepositSchema = (t: ValidationT) => z.object({ depositAmount: rules.int(t, 1, 100_000_000_000) });
export type DepositInput = z.infer<ReturnType<typeof createDepositSchema>>;
