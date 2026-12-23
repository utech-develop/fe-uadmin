import { getTranslations } from "next-intl/server";

import { RegisterPage } from "@/features/auth";
import { usesMockAuth } from "@/shared/config/env.server";

export async function generateMetadata() {
  const t = await getTranslations("auth.signup");
  return { title: t("metaTitle") };
}

export default function Page() {
  // The backend has no sign-up API yet; only the mock accounts can sign up.
  return <RegisterPage available={usesMockAuth()} />;
}
