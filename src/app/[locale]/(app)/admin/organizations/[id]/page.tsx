import { AdminOrganizationPage } from "@/features/organization";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("organizations");

export default async function Page({ params }: PageProps<"/[locale]/admin/organizations/[id]">) {
  const { id } = await params;
  return <AdminOrganizationPage id={id} />;
}
