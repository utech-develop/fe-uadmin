import { pageMetadata, PlaceholderPage } from "@/layouts";

export const generateMetadata = () => pageMetadata("schedule");

export default function Page() {
  return <PlaceholderPage page="schedule" withHeader={false} />;
}
