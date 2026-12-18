import { pageMetadata, PlaceholderPage } from "@/layouts";

export const generateMetadata = () => pageMetadata("staff");

export default function Page() {
  return <PlaceholderPage page="staff" withHeader={false} />;
}
