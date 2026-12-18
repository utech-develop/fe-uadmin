import { pageMetadata, PlaceholderPage } from "@/layouts";

export const generateMetadata = () => pageMetadata("adminOverview");

export default function Page() {
  return <PlaceholderPage page="adminOverview" />;
}
