import { StatsPage } from "@/features/events";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("stats");

export default function Page() {
  return <StatsPage />;
}
