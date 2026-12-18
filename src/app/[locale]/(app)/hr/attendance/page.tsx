import { pageMetadata, PlaceholderPage } from "@/layouts";

export const generateMetadata = () => pageMetadata("attendance");

export default function Page() {
  return <PlaceholderPage page="attendance" withHeader={false} />;
}
