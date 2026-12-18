import { EventCreatePage } from "@/features/events";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("eventCreate");

export default function Page() {
  return <EventCreatePage />;
}
