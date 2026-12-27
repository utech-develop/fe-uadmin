import { api } from "@/shared/api/client";
import { ApiError } from "@/shared/api/api-error";
import type {
  Booking,
  CompanyBooking,
  CompanyTourDetail,
  Destination,
  GuideArticle,
  Quotation,
  QuoteRequest,
  StoredFile,
  TourDeparture,
  TourDetail,
  TourSummary,
  TravelCategory,
  TravelEvent,
} from "@/shared/api/contract";
import type { DepartureStatus } from "@/shared/api/enums";
import { toCompanyTour, tourImageSrc } from "@/shared/data/tours";

import {
  isContentReady,
  toLines,
  type BookingStatusChange,
  type DepartureInput,
  type GuideInput,
  type LookupInput,
  type TourInput,
} from "../types/tours";
import { inputTotal, type QuoteInput, type QuoteStatusChange } from "../types/sales";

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
    summary: orNull(input.summary),
    code: orNull(input.code),
    meetingPoint: orNull(input.pickup),
    saleMode: input.saleMode,
    privateMinPax: input.saleMode === "JOIN" ? null : input.minGroupSize,
    privateRefPrice: input.saleMode === "JOIN" ? null : (input.referencePrice ?? null),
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
    images: input.images.map((image, sortOrder) => ({ fileId: image.fileId, alt: orNull(image.alt), sortOrder })),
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
): CompanyTourDetail {
  const content = contentBody(input);
  return {
    tour: {
      ...toCompanyTour(tour),
      ...{ code: orNull(input.code), saleMode: input.saleMode, summary: orNull(input.summary) },
      ...{ minGroupSize: input.minGroupSize ?? null, referencePrice: input.referencePrice ?? null },
      ...{ pickup: orNull(input.pickup), description: orNull(input.description) },
      ...{ imageCount: input.images.length, coverImage: input.images[0]?.url ?? null },
    },
    transport: orNull(input.transport),
    cancelPolicy: orNull(input.cancelPolicy),
    destinations: content.destinations.flatMap(({ destinationId, primary }) => {
      const found = destinations.find((item) => item.id === destinationId);
      return found ? [{ id: found.id, slug: found.slug, name: found.name, primary }] : [];
    }),
    images: input.images.map(({ url, alt }, sortOrder) => ({ url, alt: orNull(alt), sortOrder })),
    itinerary: content.days,
    inclusions: content.inclusions,
    departures: departures.map(({ departDate, ...departure }) => ({ ...departure, date: departDate })),
  };
}

/** What has already been saved, so a retry after a failure does not create the tour twice. */
export type SavedTour = { tour: TourSummary; departures: TourDeparture[] };

/** Photos of a tour with addresses the browser can open. */
const withImages = <T extends TourDetail>(detail: T): T => ({
  ...detail,
  images: detail.images.map((image) => ({ ...image, url: tourImageSrc(image.url) })),
});

export const toursApi = {
  detail: async (slug: string) => withImages(await api.get<TourDetail>(`tours/${encodeURIComponent(slug)}`)),

  /** Proposed endpoint: any tour of the company. Falls back to the public page of a published tour. */
  async companyDetail(slug: string): Promise<CompanyTourDetail> {
    try {
      return withImages(await api.get<CompanyTourDetail>(`tours/companies/me/${encodeURIComponent(slug)}`));
    } catch (error) {
      if (!(error instanceof ApiError && error.isNotFound)) throw error;
      const detail = await toursApi.detail(slug);
      return {
        ...detail,
        tour: {
          ...detail.tour,
          ...{ code: null, saleMode: "JOIN", minGroupSize: null, referencePrice: null, summary: null },
          ...{
            transport: detail.transport,
            updatedAt: null,
            imageCount: detail.images.length,
            coverImage: detail.images[0]?.url ?? null,
          },
          destinationNames: detail.destinations.map((item) => item.name),
        },
      };
    }
  },
  publish: (tourId: number) => api.post<TourSummary>(`tours/${tourId}/publish`),
  setVisibility: (tourId: number, hidden: boolean) =>
    api.post<TourSummary>(`tours/${tourId}/${hidden ? "hide" : "show"}`),

  /** Address for the form right after the upload; the backend works out its own from the file id. */
  async uploadImage(file: File) {
    const { id } = await api.upload<StoredFile>("companies/me/tour-images", file);
    return { fileId: id, url: api.fileUrl(`companies/me/tour-images/${id}`), alt: "" };
  },
  /** Makes the group (event) of a departure, with the tour's programme as its stops. */
  departureGroup: (tourId: number, departureId: number) =>
    api.post<TourDeparture>(`tours/${tourId}/companies/me/departures/${departureId}/event`),

  /**
   * Creates or updates, then sends the content, then the new departures one by
   * one. A draft whose content is not complete keeps only its information:
   * `isComplete` tells whether the rest was stored as well.
   */
  async save(
    input: TourInput,
    options: { saved: SavedTour | null; destinations: Destination[]; onSaved: (saved: SavedTour) => void },
  ): Promise<{ detail: CompanyTourDetail; isComplete: boolean }> {
    const { saved, destinations, onSaved } = options;
    const tour = saved
      ? await api.put<TourSummary>(`tours/${saved.tour.id}/companies/me`, infoBody(input))
      : await api.post<TourSummary>("tours/companies/me", infoBody(input));
    const departures = [...(saved?.departures ?? [])];
    onSaved({ tour, departures });
    const isComplete = isContentReady(input);
    if (isComplete) await api.put(`tours/${tour.id}/content`, contentBody(input));
    for (const departure of input.departures) {
      if (departures.some((item) => item.departDate === departure.departDate)) continue;
      departures.push(await toursApi.addDeparture(tour.id, departure));
      onSaved({ tour, departures });
    }
    return { detail: toDetail(tour, input, destinations, departures), isComplete };
  },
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

  /** Paid booking → its guests join the departure's group and get their QR tickets. */
  ticketBooking: (booking: Booking) =>
    api.post<CompanyBooking>(
      `bookings/${encodeURIComponent(booking.code)}/ticket?phone=${encodeURIComponent(booking.contactPhone ?? "")}`,
    ),

  /** Every version sent for one request, oldest first. */
  quotations: (quoteId: number) => api.get<Quotation[]>(`quote-requests/${quoteId}/quotations`),
  sendQuote: (quote: QuoteRequest, input: QuoteInput) => {
    const isPerPax = input.priceMode === "PER_PAX";
    return api.post<Quotation>(`quote-requests/${quote.id}/quotations`, {
      priceMode: input.priceMode,
      adultPrice: isPerPax ? (input.adultPrice ?? null) : null,
      childPrice: isPerPax ? (input.childPrice ?? null) : null,
      totalAmount: inputTotal(quote, input),
      departDate: input.departDate,
      validUntil: input.validUntil,
      depositPercent: input.depositPercent,
      adjustments: orNull(input.adjustments.trim()),
    });
  },
  setQuoteStatus: (quoteId: number, { status, reason, depositAmount }: QuoteStatusChange) => {
    const query = new URLSearchParams({ status });
    if (reason) query.set("reason", reason);
    if (depositAmount !== undefined) query.set("depositAmount", String(depositAmount));
    return api.post<QuoteRequest>(`quote-requests/${quoteId}/status?${query}`);
  },
  quoteGroup: (quoteId: number) => api.post<TravelEvent>(`quote-requests/${quoteId}/event`),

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
