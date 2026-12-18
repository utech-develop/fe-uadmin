import { Suspense } from "react";

import { StaffPage } from "@/features/hr";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("staff");

export default function Page() {
  return (
    <Suspense>
      <StaffPage />
    </Suspense>
  );
}
