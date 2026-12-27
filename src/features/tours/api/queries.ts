"use client";

import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";

import type { Booking, CompanyTourDetail, QuoteRequest, TourDetail, TourSummary } from "@/shared/api/contract";
import type { DepartureStatus } from "@/shared/api/enums";
import { eventKeys } from "@/shared/data/events";
import { salesKeys, toCompanyTour, tourKeys } from "@/shared/data/tours";
import { useAction } from "@/shared/hooks/use-action";

import type { BookingStatusChange, DepartureInput, GuideInput, LookupInput } from "../types/tours";
import type { QuoteInput, QuoteStatusChange } from "../types/sales";
import { toursApi } from "./tours-api";

const guideKeys = { all: ["guides"] as const, categories: ["guides", "categories"] as const };
const bookingsKey = ["bookings", "recent"] as const;

/**
 * Tours saved during this visit. The backend cannot list or return a draft,
 * so this is the only way to show one again; a reload empties it.
 */
export function useRecentTours() {
  const queryClient = useQueryClient();
  const { data } = useQuery<TourDetail[]>({
    queryKey: tourKeys.recent,
    queryFn: () => [],
    staleTime: Infinity,
    gcTime: Infinity,
  });
  const put = (detail: TourDetail) =>
    queryClient.setQueryData<TourDetail[]>(tourKeys.recent, (list = []) => [
      detail,
      ...list.filter((item) => item.tour.id !== detail.tour.id),
    ]);
  const setSummary = (tour: TourSummary) =>
    queryClient.setQueryData<TourDetail[]>(tourKeys.recent, (list = []) =>
      list.map((item) => (item.tour.id === tour.id ? { ...item, tour } : item)),
    );
  return { recent: data ?? [], put, setSummary };
}

/**
 * Any tour of the company with how it is sold. Where the backend cannot
 * return a draft, falls back to a draft saved during this visit.
 */
export function useTourDetail(slug: string) {
  const { recent } = useRecentTours();
  const query = useQuery({
    queryKey: tourKeys.companyDetail(slug),
    queryFn: () => toursApi.companyDetail(slug),
    retry: false,
  });
  const saved = recent.find((item) => item.tour.slug === slug);
  const draft: CompanyTourDetail | undefined = saved ? { ...saved, tour: toCompanyTour(saved.tour) } : undefined;
  const useDraft = draft !== undefined && !query.data;
  return {
    ...query,
    data: useDraft ? draft : query.data,
    error: useDraft ? null : query.error,
    isPending: useDraft ? false : query.isPending,
    isDraft: useDraft,
  };
}

export function useSubmitTour() {
  const { setSummary } = useRecentTours();
  return useAction({
    mutationFn: async (tourId: number) => {
      const tour = await toursApi.submit(tourId);
      setSummary(tour);
      return tour;
    },
    invalidate: [tourKeys.all],
  });
}

export const useReviewTour = () =>
  useAction({
    mutationFn: (input: { tourId: number; approved: boolean; note: string }) =>
      toursApi.review(input.tourId, input.approved, input.note),
    invalidate: [tourKeys.catalogue],
  });

export const useSaveDeparture = (tourId: number) =>
  useAction({
    mutationFn: (input: { id?: number; values: DepartureInput }) =>
      input.id === undefined
        ? toursApi.addDeparture(tourId, input.values)
        : toursApi.updateDeparture(tourId, input.id, input.values),
    invalidate: [tourKeys.all],
  });

export const useSetDepartureStatus = (tourId: number) =>
  useAction({
    mutationFn: (input: { id: number; status: DepartureStatus }) =>
      toursApi.setDepartureStatus(tourId, input.id, input.status),
    invalidate: [tourKeys.all],
  });

/** Bookings looked up during this visit; the backend has no list of a company's bookings. */
export function useBookings() {
  const queryClient = useQueryClient();
  const { data } = useQuery<Booking[]>({
    queryKey: bookingsKey,
    queryFn: () => [],
    staleTime: Infinity,
    gcTime: Infinity,
  });
  const put = (booking: Booking) =>
    queryClient.setQueryData<Booking[]>(bookingsKey, (list = []) => [
      booking,
      ...list.filter((item) => item.code !== booking.code),
    ]);
  const find = useAction({
    mutationFn: async (input: LookupInput) => {
      const booking = await toursApi.findBooking(input);
      put(booking);
      return booking;
    },
    invalidate: [],
  });
  const setStatus = useAction({
    mutationFn: async (input: { booking: Booking; status: BookingStatusChange; reason: string }) => {
      const booking = await toursApi.setBookingStatus(input.booking, input.status, input.reason);
      put(booking);
      return booking;
    },
    invalidate: [tourKeys.all],
  });
  return { bookings: data ?? [], find, setStatus };
}

export const useGuidesQuery = () => useQuery({ queryKey: guideKeys.all, queryFn: toursApi.guides });
export const useGuideCategoriesQuery = () =>
  useQuery({ queryKey: guideKeys.categories, queryFn: toursApi.guideCategories, staleTime: 10 * 60_000 });
export const useGuideQuery = (slug: string) =>
  useQuery({ queryKey: [...guideKeys.all, "detail", slug], queryFn: () => toursApi.guide(slug), retry: false });
export const useSaveGuide = () =>
  useAction({
    mutationFn: (input: { id?: number; values: GuideInput }) => toursApi.saveGuide(input.values, input.id),
    invalidate: [guideKeys.all],
  });

export const useSetTourVisibility = () =>
  useAction({
    mutationFn: (input: { tourId: number; hidden: boolean }) => toursApi.setVisibility(input.tourId, input.hidden),
    invalidate: [tourKeys.all],
  });

export const useDepartureGroup = (tourId: number) =>
  useAction({
    mutationFn: (departureId: number) => toursApi.departureGroup(tourId, departureId),
    invalidate: [tourKeys.all, eventKeys.all],
  });

/** Every change to a booking moves seats, so departures and dashboards reload too. */
export const useBookingStatus = () =>
  useAction({
    mutationFn: (input: { booking: Booking; status: BookingStatusChange; reason?: string }) =>
      toursApi.setBookingStatus(input.booking, input.status, input.reason ?? ""),
    invalidate: [tourKeys.all, salesKeys.bookings],
  });

export const useTicketBooking = () =>
  useAction({ mutationFn: toursApi.ticketBooking, invalidate: [tourKeys.all, salesKeys.bookings, eventKeys.all] });

const quotationsOptions = (quoteId: number) => ({
  queryKey: [...salesKeys.quotes, quoteId, "quotations"] as const,
  queryFn: () => toursApi.quotations(quoteId),
});

export const useQuotationsQuery = (quoteId: number, enabled: boolean) =>
  useQuery({ ...quotationsOptions(quoteId), enabled });

/** Latest price of each request, by request id. The backend's list leaves prices out, so ask only for the rows shown. */
export function useLatestQuotations(quoteIds: number[]) {
  return useQueries({
    queries: quoteIds.map(quotationsOptions),
    combine: (results) =>
      new Map(
        results.flatMap((result, index) => {
          const latest = result.data?.at(-1);
          return latest ? [[quoteIds[index], latest] as const] : [];
        }),
      ),
  });
}

export const useSendQuote = (quote: QuoteRequest) =>
  useAction({
    mutationFn: (input: QuoteInput) => toursApi.sendQuote(quote, input),
    invalidate: [salesKeys.quotes],
  });

export const useQuoteStatus = (quoteId: number) =>
  useAction({
    mutationFn: (input: QuoteStatusChange) => toursApi.setQuoteStatus(quoteId, input),
    invalidate: [salesKeys.quotes],
  });

export const useQuoteGroup = (quoteId: number) =>
  useAction({ mutationFn: () => toursApi.quoteGroup(quoteId), invalidate: [salesKeys.quotes, eventKeys.all] });
