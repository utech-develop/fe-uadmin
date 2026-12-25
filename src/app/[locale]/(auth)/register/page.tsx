import { getTranslations } from "next-intl/server";

import { RegisterPage } from "@/features/auth";

export async function generateMetadata() {
  const t = await getTranslations("auth.signup");
  return { title: t("metaTitle") };
}

export default function Page() {
  return <RegisterPage />;
}
