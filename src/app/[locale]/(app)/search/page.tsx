import { pageMetadata, PlaceholderPage } from "@/layouts";

export const generateMetadata = () => pageMetadata("search");

export default function Page() {
  return <PlaceholderPage page="search" />;
}
