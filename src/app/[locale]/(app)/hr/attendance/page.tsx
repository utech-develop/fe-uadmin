import { PlaceholderPage, placeholderMetadata } from "@/layouts";

export const generateMetadata = () => placeholderMetadata("attendance");

export default function Page() {
  return <PlaceholderPage page="attendance" withHeader={false} />;
}
