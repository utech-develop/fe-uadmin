import { getTranslations } from "next-intl/server";

import { LoginPage } from "@/features/auth";
import { MOCK_PASSWORD, MOCK_USERNAMES } from "@/mock-data/users.server";
import { getServerEnv } from "@/shared/config/env.server";

export async function generateMetadata() {
  const t = await getTranslations("auth.login");
  return { title: t("metaTitle") };
}

export default async function Page() {
  const t = await getTranslations("auth.login");
  // Production refuses the mock accounts, so it must not advertise them either.
  const hint =
    getServerEnv().APP_ENV === "production"
      ? undefined
      : t("mockHint", { usernames: MOCK_USERNAMES.join(", "), password: MOCK_PASSWORD });
  return <LoginPage hint={hint} />;
}
