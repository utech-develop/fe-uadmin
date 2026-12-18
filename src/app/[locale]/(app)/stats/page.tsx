import { pageMetadata, PlaceholderPage } from "@/layouts";

export const generateMetadata = () => pageMetadata("stats");

export default function Page() {
  return <PlaceholderPage page="stats" />;
}
