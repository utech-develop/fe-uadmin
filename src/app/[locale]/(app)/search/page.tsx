import { Suspense } from "react";

import { SearchPage } from "@/features/events";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("search");

export default function Page() {
  return (
    <Suspense>
      <SearchPage />
    </Suspense>
  );
}
