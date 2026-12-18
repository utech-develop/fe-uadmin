import type { TourDetail, TravelCategory } from "@/shared/api/contract";

import { TOUR_DEFAULTS, type TourInput } from "../types/tours";

/** Form values of an existing tour. The description is not returned by the backend, so it starts empty. */
export function toTourInput(detail: TourDetail, categories: TravelCategory[]): TourInput {
  const { tour } = detail;
  const primary = detail.destinations.find((item) => item.primary);
  const items = (kind: string) =>
    detail.inclusions.flatMap((item) => (item.kind === kind && item.content ? [item.content] : [])).join("\n");
  return {
    ...TOUR_DEFAULTS,
    title: tour.title,
    slug: tour.slug,
    categoryId: String(categories.find((item) => item.name === tour.categoryName)?.id ?? ""),
    durationDays: tour.durationDays ?? 1,
    durationNights: tour.durationNights ?? 0,
    departFrom: tour.departFrom ?? "",
    transport: detail.transport ?? "",
    cancelPolicy: detail.cancelPolicy ?? "",
    days: detail.itinerary.map((day) => ({
      title: day.title,
      stops: day.stops.map((stop) => ({ atTime: stop.atTime?.slice(0, 5) ?? "", title: stop.title })),
    })),
    primaryDestinationId: primary ? String(primary.id) : "",
    otherDestinationIds: detail.destinations.filter((item) => !item.primary).map((item) => String(item.id)),
    images: detail.images.map((image) => ({ url: image.url ?? "", alt: image.alt ?? "" })),
    included: items("INCLUDED"),
    excluded: items("EXCLUDED"),
  };
}
