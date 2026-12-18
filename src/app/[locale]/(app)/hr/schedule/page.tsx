import { SchedulePage } from "@/features/hr";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("schedule");

export default function Page() {
  return <SchedulePage />;
}
