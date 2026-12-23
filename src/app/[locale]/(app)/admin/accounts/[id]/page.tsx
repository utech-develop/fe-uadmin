import { AccountDetailPage } from "@/features/system";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("accounts");

export default async function Page({ params }: PageProps<"/[locale]/admin/accounts/[id]">) {
  const { id } = await params;
  return <AccountDetailPage id={id} />;
}
