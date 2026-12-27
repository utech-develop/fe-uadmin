"use client";

import { useQueries, useQuery } from "@tanstack/react-query";

import { ApiError } from "@/shared/api/api-error";
import { api } from "@/shared/api/client";
import type {
  Company,
  CompanyBooking,
  CompanyTour,
  Destination,
  QuoteRequest,
  TourDeparture,
  TourPage,
  TourSummary,
  TravelCategory,
} from "@/shared/api/contract";

import type { KnownPermission } from "@/shared/auth/types";
import { useCurrentUser, usePermission } from "@/shared/auth/use-permission";

import { useCompanyQuery } from "./company";

export const tourKeys = {
  all: ["tours"] as const,
  catalogue: ["tours", "catalogue"] as const,
  /** Tours created in this visit. The backend does not list drafts. */
  recent: ["tours", "recent"] as const,
  detail: (slug: string) => ["tours", "detail", slug] as const,
  departures: (tourId: number) => ["tours", "departures", tourId] as const,
  /** Proposed endpoint: every tour of the company, drafts included. */
  company: ["tours", "company"] as const,
  companyDetail: (slug: string) => ["tours", "company", slug] as const,
  categories: ["tours", "categories"] as const,
  destinations: ["destinations"] as const,
};

async function readCatalogue(): Promise<TourSummary[]> {
  const rows: TourSummary[] = [];
  for (let page = 0; page < 20; page += 1) {
    const part = await api.get<TourPage>("tours", { page, size: 100 });
    rows.push(...part.items);
    if (page + 1 >= part.totalPages) break;
  }
  return rows;
}

/** Every published tour, of all companies. Drafts and tours under review are not in the catalogue. */
export function useCatalogueQuery(enabled = true) {
  return useQuery({ queryKey: tourKeys.catalogue, queryFn: readCatalogue, enabled });
}

/** Published tours of the caller's company. */
export function usePublishedToursQuery() {
  const company = useCompanyQuery();
  const companyId = company.data?.id;
  const catalogue = useCatalogueQuery(usePermission("tour:read"));
  return {
    data: catalogue.data?.filter((tour) => tour.companyId === companyId),
    isPending: catalogue.isLoading || company.isLoading,
    isFetching: catalogue.isFetching,
    error: catalogue.error ?? company.error,
    refetch: () => Promise.all([catalogue.refetch(), company.refetch()]),
  };
}

export function useTourDeparturesQuery(tourId: number | undefined) {
  return useQuery({
    queryKey: tourKeys.departures(tourId ?? 0),
    queryFn: () => api.get<TourDeparture[]>(`tours/${tourId}/departures`),
    enabled: tourId !== undefined,
  });
}

const departuresOptions = (tourId: number) => ({
  queryKey: tourKeys.departures(tourId),
  queryFn: () => api.get<TourDeparture[]>(`tours/${tourId}/departures`),
});

/** Departures of several tours at once, by tour id; tours still loading are missing from the map. */
export function useDeparturesOf(tourIds: number[]) {
  return useQueries({
    queries: tourIds.map(departuresOptions),
    combine: (results) => ({
      byTour: new Map(
        results.flatMap((result, index) => (result.data ? [[tourIds[index], result.data] as const] : [])),
      ),
      isPending: results.some((result) => result.isPending),
    }),
  });
}

export function useTourCategoriesQuery() {
  return useQuery({
    queryKey: tourKeys.categories,
    queryFn: () => api.get<TravelCategory[]>("tours/categories"),
    staleTime: 10 * 60_000,
  });
}

export function useDestinationsQuery() {
  return useQuery({
    queryKey: tourKeys.destinations,
    queryFn: () => api.get<Destination[]>("destinations"),
    staleTime: 10 * 60_000,
  });
}

/** Bookings and quotes change together with departures, so their keys sit under `tourKeys.all` too. */
export const salesKeys = {
  bookings: ["tours", "sales", "bookings"] as const,
  quotes: ["tours", "sales", "quotes"] as const,
};

const isMissing = (error: unknown) => error instanceof ApiError && error.isNotFound;

/** What the backend's list of published tours can say about a tour, until it lists the company's own tours. */
export const toCompanyTour = (tour: TourSummary): CompanyTour => ({
  ...tour,
  ...{ code: null, saleMode: "JOIN", minGroupSize: null, referencePrice: null, summary: null },
  ...{ transport: null, updatedAt: null, destinationNames: [], imageCount: 0, coverImage: null },
});

/** File id in a photo's address, whether the backend's or this app's; null for a link to another site. */
export const tourImageId = (url: string | null | undefined) =>
  Number(/\/tour-images\/(\d+)$/.exec(url ?? "")?.[1]) || null;

/** The backend stores its own path for a photo. The browser reads it through this app instead. */
export function tourImageSrc(url: string | null) {
  const id = tourImageId(url);
  return id ? api.fileUrl(`companies/me/tour-images/${id}`) : url;
}

async function readCompanyTours(): Promise<CompanyTour[]> {
  try {
    const rows = await api.get<CompanyTour[]>("tours/companies/me");
    return rows.map((row) => ({ ...row, coverImage: tourImageSrc(row.coverImage) }));
  } catch (error) {
    if (!isMissing(error)) throw error;
    const [catalogue, company] = await Promise.all([readCatalogue(), api.get<Company>("companies/me")]);
    return catalogue.filter((tour) => tour.companyId === company.id).map(toCompanyTour);
  }
}

/** Company screens only: personal accounts have no company to read. */
function useForCompany(permission: KnownPermission) {
  const isAllowed = usePermission(permission);
  return useCurrentUser().user?.accountType === "org" && isAllowed;
}

/** Every tour of the caller's company. Falls back to its published tours where the backend has no such list. */
export function useCompanyToursQuery() {
  const enabled = useForCompany("tour:read");
  return useQuery({ queryKey: tourKeys.company, queryFn: readCompanyTours, enabled });
}

export function useCompanyBookingsQuery() {
  const enabled = useForCompany("booking:manage");
  return useQuery({
    queryKey: salesKeys.bookings,
    queryFn: () => api.get<CompanyBooking[]>("bookings/companies/me"),
    enabled,
    retry: (count, error) => !isMissing(error) && count < 2,
  });
}

export function useQuotesQuery() {
  const enabled = useForCompany("booking:manage");
  return useQuery({
    queryKey: salesKeys.quotes,
    queryFn: () => api.get<QuoteRequest[]>("companies/me/quote-requests"),
    enabled,
    retry: (count, error) => !isMissing(error) && count < 2,
  });
}
