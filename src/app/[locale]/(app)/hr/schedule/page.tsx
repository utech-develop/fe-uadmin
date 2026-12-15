import { PlaceholderPage, placeholderMetadata } from "@/layouts";

export const generateMetadata = () => placeholderMetadata("schedule");

export default function Page() {
  return <PlaceholderPage page="schedule" withHeader={false} />;
}
