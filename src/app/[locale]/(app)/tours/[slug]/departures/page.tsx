import { TourDetailPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("tours");

export default async function Page({ params }: PageProps<"/[locale]/tours/[slug]/departures">) {
  const { slug } = await params;
  return <TourDetailPage slug={slug} tab="departures" />;
}
