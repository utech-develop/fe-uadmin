import { Suspense } from "react";

import { AttendancePage } from "@/features/hr";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("attendance");

export default function Page() {
  return (
    <Suspense>
      <AttendancePage />
    </Suspense>
  );
}
