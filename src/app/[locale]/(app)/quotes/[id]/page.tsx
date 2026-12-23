import { QuoteDetailPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("quotes");

export default async function Page({ params }: PageProps<"/[locale]/quotes/[id]">) {
  const { id } = await params;
  return <QuoteDetailPage id={id} />;
}
