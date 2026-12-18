import { TourEditPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("tours");

export default async function Page({ params }: PageProps<"/[locale]/tours/[slug]/edit">) {
  const { slug } = await params;
  return <TourEditPage slug={slug} />;
}
