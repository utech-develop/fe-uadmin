"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/shared/api/client";
import type { Destination, TourDeparture, TourPage, TourSummary, TravelCategory } from "@/shared/api/contract";

import { usePermission } from "@/shared/auth/use-permission";

import { useCompanyQuery } from "./company";

export const tourKeys = {
  all: ["tours"] as const,
  catalogue: ["tours", "catalogue"] as const,
  /** Tours created in this visit. The backend does not list drafts. */
  recent: ["tours", "recent"] as const,
  detail: (slug: string) => ["tours", "detail", slug] as const,
  departures: (tourId: number) => ["tours", "departures", tourId] as const,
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
