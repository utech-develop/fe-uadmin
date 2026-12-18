import { Suspense } from "react";

import { TourListPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("tours");

export default function Page() {
  return (
    <Suspense>
      <TourListPage />
    </Suspense>
  );
}
