import { VerificationPage } from "@/features/organization";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("verification");

export default function Page() {
  return <VerificationPage />;
}
