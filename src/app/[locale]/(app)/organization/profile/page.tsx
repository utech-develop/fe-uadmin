import { ProfilePage } from "@/features/organization";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("organizationProfile");

export default function Page() {
  return <ProfilePage />;
}
