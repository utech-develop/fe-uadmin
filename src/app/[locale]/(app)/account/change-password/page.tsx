import { notFound } from "next/navigation";
import { usesMockAuth } from "@/shared/config/env.server";
import { getTranslations } from "next-intl/server";

import { ChangePasswordPage } from "@/features/auth";

export async function generateMetadata() {
  const t = await getTranslations("auth.changePassword");
  return { title: t("metaTitle") };
}

export default function Page() {
  if (!usesMockAuth()) notFound();
  return <ChangePasswordPage />;
}
