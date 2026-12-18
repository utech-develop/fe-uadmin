import { GuideEditorPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("guides");

export default async function Page({ params }: PageProps<"/[locale]/admin/guides/[slug]">) {
  const { slug } = await params;
  return <GuideEditorPage slug={slug} />;
}
