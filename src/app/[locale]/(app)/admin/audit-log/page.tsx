import { Suspense } from "react";

import { AuditLogPage } from "@/features/system";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("auditLog");

export default function Page() {
  return (
    <Suspense>
      <AuditLogPage />
    </Suspense>
  );
}
