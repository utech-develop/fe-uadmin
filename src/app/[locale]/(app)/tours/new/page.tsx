import { TourCreatePage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("tourCreate");

export default function Page() {
  return <TourCreatePage />;
}
