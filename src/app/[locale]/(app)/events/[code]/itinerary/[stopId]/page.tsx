import { EventStopPage } from "@/features/events";

export default async function Page({ params }: PageProps<"/[locale]/events/[code]/itinerary/[stopId]">) {
  const { stopId } = await params;
  return <EventStopPage stopId={stopId} />;
}
