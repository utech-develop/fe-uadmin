import { Suspense } from "react";

import { AccountsPage } from "@/features/system";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("accounts");

export default function Page() {
  return (
    <Suspense>
      <AccountsPage />
    </Suspense>
  );
}
