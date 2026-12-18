import { DashboardPage } from "@/features/events";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("overview");

export default function Page() {
  return <DashboardPage />;
}
