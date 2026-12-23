import { VerificationPage } from "@/features/organization";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("verification");

export default async function Page({ params }: PageProps<"/[locale]/verification/[step]">) {
  const { step } = await params;
  return <VerificationPage step={step} />;
}
