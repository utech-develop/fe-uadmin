import { api } from "@/shared/api/client";
import type {
  Booking,
  Destination,
  GuideArticle,
  TourDeparture,
  TourDetail,
  TourSummary,
  TravelCategory,
} from "@/shared/api/contract";
import type { DepartureStatus } from "@/shared/api/enums";

import {
  toLines,
  type BookingStatusChange,
  type DepartureInput,
  type GuideInput,
  type LookupInput,
  type TourInput,
} from "../types/tours";

const orNull = (value: string) => value || null;
const idOrNull = (value: string) => (value ? Number(value) : null);

function infoBody(input: TourInput) {
  return {
    categoryId: idOrNull(input.categoryId),
    slug: input.slug,
    title: input.title,
    durationDays: input.durationDays,
    durationNights: input.durationNights,
    departFrom: input.departFrom,
    transport: orNull(input.transport),
    cancelPolicy: orNull(input.cancelPolicy),
    description: orNull(input.description),
  };
}

function contentBody(input: TourInput) {
  const items = (kind: "INCLUDED" | "EXCLUDED", text: string) =>
    toLines(text).map((content, sortOrder) => ({ kind, content, sortOrder }));
  return {
    destinations: [
      { destinationId: Number(input.primaryDestinationId), primary: true },
      ...input.otherDestinationIds
        .filter((id) => id !== input.primaryDestinationId)
        .map((id) => ({ destinationId: Number(id), primary: false })),
    ],
    images: input.images.map((image, sortOrder) => ({ url: image.url, alt: orNull(image.alt), sortOrder })),
    days: input.days.map((day, index) => ({
      dayNo: index + 1,
      title: day.title,
      stops: day.stops
        .toSorted((a, b) => a.atTime.localeCompare(b.atTime))
        .map((stop, sortOrder) => ({ ...stop, sortOrder })),
    })),
    inclusions: [...items("INCLUDED", input.included), ...items("EXCLUDED", input.excluded)],
  };
}

const departureBody = (input: DepartureInput) => ({
  departDate: input.departDate,
  adultPrice: input.adultPrice ?? null,
  childPrice: input.childPrice ?? null,
  capacity: input.capacity,
});

/** The tour as the detail page shows it, built from the form because drafts cannot be read back. */
function toDetail(
  tour: TourSummary,
  input: TourInput,
  destinations: Destination[],
  departures: TourDeparture[],
): TourDetail {
  const content = contentBody(input);
  return {
    tour,
    transport: orNull(input.transport),
    cancelPolicy: orNull(input.cancelPolicy),
    destinations: content.destinations.flatMap(({ destinationId, primary }) => {
      const found = destinations.find((item) => item.id === destinationId);
      return found ? [{ id: found.id, slug: found.slug, name: found.name, primary }] : [];
    }),
    images: content.images,
    itinerary: content.days,
    inclusions: content.inclusions,
    departures: departures.map(({ departDate, ...departure }) => ({ ...departure, date: departDate })),
  };
}

/** What has already been saved, so a retry after a failure does not create the tour twice. */
export type SavedTour = { tour: TourSummary; departures: TourDeparture[] };

export const toursApi = {
  detail: (slug: string) => api.get<TourDetail>(`tours/${encodeURIComponent(slug)}`),

  /** Creates or updates, then sends the content, then the new departures one by one. */
  async save(
    input: TourInput,
    options: { saved: SavedTour | null; destinations: Destination[]; onSaved: (saved: SavedTour) => void },
  ): Promise<TourDetail> {
    const { saved, destinations, onSaved } = options;
    const tour = saved
      ? await api.put<TourSummary>(`tours/${saved.tour.id}/companies/me`, infoBody(input))
      : await api.post<TourSummary>("tours/companies/me", infoBody(input));
    const departures = [...(saved?.departures ?? [])];
    onSaved({ tour, departures });
    await api.put(`tours/${tour.id}/content`, contentBody(input));
    for (const departure of input.departures) {
      if (departures.some((item) => item.departDate === departure.departDate)) continue;
      departures.push(await toursApi.addDeparture(tour.id, departure));
      onSaved({ tour, departures });
    }
    return toDetail(tour, input, destinations, departures);
  },
  submit: (tourId: number) => api.post<TourSummary>(`tours/${tourId}/submit`),
  review: (tourId: number, approved: boolean, reviewNote: string) =>
    api.post<TourSummary>(`tours/admin/${tourId}/review`, { approved, reviewNote: orNull(reviewNote) }),

  addDeparture: (tourId: number, input: DepartureInput) =>
    api.post<TourDeparture>(`tours/${tourId}/departures`, departureBody(input)),
  updateDeparture: (tourId: number, departureId: number, input: DepartureInput) =>
    api.put<TourDeparture>(`tours/${tourId}/departures/${departureId}`, departureBody(input)),
  setDepartureStatus: (tourId: number, departureId: number, status: DepartureStatus) =>
    api.patch<TourDeparture>(`tours/${tourId}/departures/${departureId}/status`, { status }),

  findBooking: ({ code, phone }: LookupInput) => api.get<Booking>("bookings/lookup", { code, phone }),
  setBookingStatus: (booking: Booking, status: BookingStatusChange, reason: string) =>
    api.patch<Booking>(
      `bookings/${encodeURIComponent(booking.code)}/status`,
      { status, reason: orNull(reason) },
      { phone: booking.contactPhone ?? "" },
    ),

  guides: () => api.get<GuideArticle[]>("guides"),
  guide: (slug: string) => api.get<GuideArticle>(`guides/${encodeURIComponent(slug)}`),
  guideCategories: () => api.get<TravelCategory[]>("guides/categories"),
  saveGuide(input: GuideInput, guideId?: number) {
    const body = {
      categoryId: Number(input.categoryId),
      destinationId: idOrNull(input.destinationId),
      slug: input.slug,
      title: input.title,
      summary: orNull(input.summary),
      content: input.content,
      coverUrl: orNull(input.coverUrl),
      readingMinutes: input.readingMinutes ?? null,
      status: input.status,
    };
    return guideId === undefined
      ? api.post<GuideArticle>("guides/admin", body)
      : api.put<GuideArticle>(`guides/admin/${guideId}`, body);
  },
};
