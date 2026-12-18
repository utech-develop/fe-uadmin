import { BillingPage } from "@/features/organization";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("billing");

export default function Page() {
  return <BillingPage />;
}
