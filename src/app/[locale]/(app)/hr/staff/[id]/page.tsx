import { StaffDetailPage } from "@/features/hr";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("staff");

export default async function Page({ params }: PageProps<"/[locale]/hr/staff/[id]">) {
  const { id } = await params;
  return <StaffDetailPage id={id} />;
}
