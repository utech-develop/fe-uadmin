import { EventLayout } from "@/features/events";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("events");

export default async function Layout({ children, params }: LayoutProps<"/[locale]/events/[code]">) {
  const { code } = await params;
  return <EventLayout code={decodeURIComponent(code)}>{children}</EventLayout>;
}
