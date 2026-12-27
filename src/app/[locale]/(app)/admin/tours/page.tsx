import { PublishedToursPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("publishedTours");

export default function Page() {
  return <PublishedToursPage />;
}
