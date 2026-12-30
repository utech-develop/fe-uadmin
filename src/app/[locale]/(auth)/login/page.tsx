import { getTranslations } from "next-intl/server";

import { LoginPage } from "@/features/auth";

export async function generateMetadata() {
  const t = await getTranslations("auth.login");
  return { title: t("metaTitle") };
}

export default async function Page() {
  return <LoginPage />;
}
