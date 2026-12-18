import { NotificationsPage } from "@/features/events";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("notifications");

export default function Page() {
  return <NotificationsPage />;
}
