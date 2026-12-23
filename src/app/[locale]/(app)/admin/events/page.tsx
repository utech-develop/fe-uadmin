import { Suspense } from "react";

import { SystemEventsPage } from "@/features/system";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("adminEvents");

export default function Page() {
  return (
    <Suspense>
      <SystemEventsPage />
    </Suspense>
  );
}
