import { AppLayout } from "@/layouts";

export default function Layout({ children }: LayoutProps<"/[locale]">) {
  return <AppLayout>{children}</AppLayout>;
}
