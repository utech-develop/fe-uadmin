import { TourReviewPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("tourReview");

export default function Page() {
  return <TourReviewPage />;
}
