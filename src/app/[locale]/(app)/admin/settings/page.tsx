import { SystemSettingsPage } from "@/features/system";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("adminSettings");

export default function Page() {
  return <SystemSettingsPage />;
}
