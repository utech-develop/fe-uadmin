import { PlaceholderPage, placeholderMetadata } from "@/layouts";

export const generateMetadata = () => placeholderMetadata("staff");

export default function Page() {
  return <PlaceholderPage page="staff" withHeader={false} />;
}
