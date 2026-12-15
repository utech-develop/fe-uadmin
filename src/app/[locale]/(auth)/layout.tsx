import { AuthLayout } from "@/layouts";

export default function Layout({ children }: LayoutProps<"/[locale]">) {
  return <AuthLayout>{children}</AuthLayout>;
}
