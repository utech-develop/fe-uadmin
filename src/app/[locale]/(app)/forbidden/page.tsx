import { getTranslations } from "next-intl/server";

import { StatusPage } from "@/layouts";
import { homePath } from "@/shared/auth/access";
import { getCurrentUser } from "@/shared/auth/session.server";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";

export async function generateMetadata() {
  const t = await getTranslations("errors.forbidden");
  return { title: t("title") };
}

export default async function Page() {
  const [t, user] = await Promise.all([getTranslations("errors.forbidden"), getCurrentUser()]);
  return (
    <StatusPage
      code="403"
      title={t("title")}
      description={t("description")}
      actions={
        <Button asChild>
          <Link href={homePath(user)}>{t("backHome")}</Link>
        </Button>
      }
    />
  );
}
