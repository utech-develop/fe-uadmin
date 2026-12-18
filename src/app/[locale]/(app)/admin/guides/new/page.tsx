import { GuideEditorPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("guides");

export default function Page() {
  return <GuideEditorPage />;
}
