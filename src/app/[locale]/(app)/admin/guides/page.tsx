import { GuideListPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("guides");

export default function Page() {
  return <GuideListPage />;
}
