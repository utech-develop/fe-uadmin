import { Suspense } from "react";

import { QuoteListPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("quotes");

export default function Page() {
  return (
    <Suspense>
      <QuoteListPage />
    </Suspense>
  );
}
