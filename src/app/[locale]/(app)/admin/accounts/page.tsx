import { pageMetadata, PlaceholderPage } from "@/layouts";

export const generateMetadata = () => pageMetadata("accounts");

export default function Page() {
  return <PlaceholderPage page="accounts" />;
}
