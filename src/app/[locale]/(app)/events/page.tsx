import { Suspense } from "react";

import { EventListPage } from "@/features/events";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("events");

export default function Page() {
  return (
    <Suspense>
      <EventListPage />
    </Suspense>
  );
}
