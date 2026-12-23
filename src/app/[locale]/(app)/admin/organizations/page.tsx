import { Suspense } from "react";

import { AdminOrganizationsPage } from "@/features/organization";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("organizations");

export default function Page() {
  return (
    <Suspense>
      <AdminOrganizationsPage />
    </Suspense>
  );
}
