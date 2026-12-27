import type { CompanyTourDetail, TravelCategory } from "@/shared/api/contract";

import { tourImageId } from "@/shared/data/tours";

import { TOUR_DEFAULTS, type TourInput } from "../types/tours";

export function toTourInput(detail: CompanyTourDetail, categories: TravelCategory[]): TourInput {
  const { tour } = detail;
  const primary = detail.destinations.find((item) => item.primary);
  const items = (kind: string) =>
    detail.inclusions.flatMap((item) => (item.kind === kind && item.content ? [item.content] : [])).join("\n");
  return {
    ...TOUR_DEFAULTS,
    title: tour.title,
    summary: tour.summary ?? "",
    pickup: tour.pickup ?? "",
    description: tour.description ?? "",
    saleMode: tour.saleMode === "BOTH" || tour.saleMode === "PRIVATE" ? tour.saleMode : "JOIN",
    minGroupSize: tour.minGroupSize ?? 2,
    referencePrice: tour.referencePrice ?? undefined,
    slug: tour.slug,
    code: tour.code ?? "",
    categoryId: String(categories.find((item) => item.name === tour.categoryName)?.id ?? ""),
    durationDays: Math.max(1, tour.durationDays ?? 0, detail.itinerary.length),
    durationNights: tour.durationNights ?? 0,
    departFrom: tour.departFrom ?? "",
    transport: detail.transport ?? "",
    cancelPolicy: detail.cancelPolicy ?? "",
    days: Array.from({ length: Math.max(1, tour.durationDays ?? 0, detail.itinerary.length) }, (_, index) => {
      const day = detail.itinerary[index];
      return day
        ? {
            title: day.title,
            stops: day.stops.map((stop) => ({ atTime: stop.atTime?.slice(0, 5) ?? "", title: stop.title })),
          }
        : { title: "", stops: [] };
    }),
    primaryDestinationId: primary ? String(primary.id) : "",
    otherDestinationIds: detail.destinations.filter((item) => !item.primary).map((item) => String(item.id)),
    // Links to other sites cannot be kept: the backend only takes files uploaded to it.
    images: detail.images.flatMap(({ url, alt }) => {
      const fileId = tourImageId(url);
      return fileId ? [{ fileId, url: url ?? "", alt: alt ?? "" }] : [];
    }),
    included: items("INCLUDED"),
    excluded: items("EXCLUDED"),
  };
}
