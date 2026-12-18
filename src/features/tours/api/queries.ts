"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import type { Booking, TourDetail, TourSummary } from "@/shared/api/contract";
import type { DepartureStatus } from "@/shared/api/enums";
import { tourKeys } from "@/shared/data/tours";
import { useAction } from "@/shared/hooks/use-action";

import type { BookingStatusChange, DepartureInput, GuideInput, LookupInput } from "../types/tours";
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

/** A published tour from the backend, or a draft saved during this visit. */
export function useTourDetail(slug: string) {
  const { recent } = useRecentTours();
  const draft = recent.find((item) => item.tour.slug === slug);
  const query = useQuery({
    queryKey: tourKeys.detail(slug),
    queryFn: () => toursApi.detail(slug),
    enabled: !draft,
    retry: false,
  });
  return { ...query, data: draft ?? query.data, error: draft ? null : query.error, isDraft: Boolean(draft) };
}

export function useSubmitTour() {
  const { setSummary } = useRecentTours();
  return useAction({
    mutationFn: async (tourId: number) => {
      const tour = await toursApi.submit(tourId);
      setSummary(tour);
      return tour;
    },
    invalidate: [tourKeys.catalogue],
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
    invalidate: [tourKeys.departures(tourId), tourKeys.catalogue],
  });

export const useSetDepartureStatus = (tourId: number) =>
  useAction({
    mutationFn: (input: { id: number; status: DepartureStatus }) =>
      toursApi.setDepartureStatus(tourId, input.id, input.status),
    invalidate: [tourKeys.departures(tourId), tourKeys.catalogue],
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
