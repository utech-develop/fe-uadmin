import { Suspense } from "react";

import { TourDetailPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("tours");

export default async function Page({ params }: PageProps<"/[locale]/tours/[slug]/bookings">) {
  const { slug } = await params;
  return (
    <Suspense>
      <TourDetailPage slug={slug} tab="bookings" />
    </Suspense>
  );
}
