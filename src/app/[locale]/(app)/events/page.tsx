import { pageMetadata, PlaceholderPage } from "@/layouts";

export const generateMetadata = () => pageMetadata("events");

export default function Page() {
  return <PlaceholderPage page="events" />;
}
