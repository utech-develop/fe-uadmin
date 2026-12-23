import type { CompanyBooking, CompanyTour, TourDeparture } from "@/shared/api/contract";
import { addDays } from "@/shared/utils/format";
/** Preview only. Never put synthetic records in the query cache. */
export function demoSales(today: string, titles: string[]) {
  const byTour = new Map<number, TourDeparture[]>();
  const tours = titles.map((title, index): CompanyTour => {
    const id = index + 1,
      nextDeparture = addDays(today, id * 5),
      priceFrom = id * 1200000;
    byTour.set(id, [
      {
        id,
        tourId: id,
        departDate: nextDeparture,
        adultPrice: priceFrom,
        childPrice: null,
        capacity: 30,
        seatsHeld: 10 + id * 6,
        status: "OPEN",
      },
    ]);
    return {
      id,
      title,
      slug: "",
      code: "DEMO-" + id,
      status: "PUBLISHED",
      saleMode: "JOIN",
      priceFrom,
      nextDeparture,
      durationDays: id,
      durationNights: index,
      departFrom: null,
      categoryName: null,
      companyId: null,
      minGroupSize: null,
      referencePrice: null,
      summary: null,
      transport: null,
      reviewNote: null,
      updatedAt: null,
      destinationNames: [],
      imageCount: 0,
      coverImage: null,
    };
  });
  const bookings = Array.from({ length: 180 }, (_, i): CompanyBooking => {
    const tour = tours[i % titles.length],
      adults = 1 + ((i * 7) % 5),
      createdAt = addDays(today, -i) + "T09:00:00+07:00";
    return {
      id: i,
      code: "DEMO-" + i,
      departureId: null,
      tourId: tour.id,
      companyId: null,
      userId: null,
      contactName: null,
      contactPhone: null,
      contactEmail: null,
      adults,
      children: 0,
      adultPrice: tour.priceFrom,
      childPrice: null,
      totalAmount: adults * (tour.priceFrom ?? 0),
      status: i % 4 === 0 ? "CANCELLED" : i % 3 === 0 ? "TICKETED" : "PAID",
      holdExpiresAt: null,
      createdAt,
      confirmedAt: createdAt,
      paidAt: i % 4 === 0 ? null : createdAt,
      departDate: null,
      tourTitle: tour.title,
      tourCode: tour.code,
      tourSlug: null,
      note: null,
      cancelReason: null,
      ticketedAt: null,
      eventCode: null,
    };
  });
  return { tours, bookings, byTour };
}
