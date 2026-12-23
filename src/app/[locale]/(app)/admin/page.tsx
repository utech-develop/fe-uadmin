import { SystemOverviewPage } from "@/features/system";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("adminOverview");

export default function Page() {
  return <SystemOverviewPage />;
}
