import { CheckInPage } from "@/features/events";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("checkIn");

export default function Page() {
  return <CheckInPage />;
}
