import { ProfilePage } from "@/features/auth";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("accountProfile");

export default function Page() {
  return <ProfilePage />;
}
