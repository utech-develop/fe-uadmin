import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { UiKitPage } from "@/features/ui-kit";
import { getServerEnv } from "@/shared/config/env.server";

export async function generateMetadata() {
  const t = await getTranslations("uiKit");
  return { title: t("title") };
}

/** Component catalogue for developers; does not exist in production. */
export default function Page() {
  if (getServerEnv().APP_ENV === "production") notFound();
  return <UiKitPage />;
}
