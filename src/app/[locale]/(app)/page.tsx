import { pageMetadata, PlaceholderPage } from "@/layouts";

export const generateMetadata = () => pageMetadata("overview");

export default function Page() {
  return <PlaceholderPage page="overview" />;
}
