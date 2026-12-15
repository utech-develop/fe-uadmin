import { HrLayout } from "@/layouts";

export default function Layout({ children }: LayoutProps<"/[locale]/hr">) {
  return <HrLayout>{children}</HrLayout>;
}
