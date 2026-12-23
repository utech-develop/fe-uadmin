import { Suspense } from "react";

import { BookingPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("bookings");

export default function Page() {
  return (
    <Suspense>
      <BookingPage />
    </Suspense>
  );
}
