import { SettingsPage } from "@/features/organization";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("organizationSettings");

export default function Page() {
  return <SettingsPage />;
}
