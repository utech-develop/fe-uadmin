import { getTranslations } from "next-intl/server";

import { StatusPage } from "@/layouts";
import { homePath } from "@/shared/auth/access";
import { getCurrentUser } from "@/shared/auth/session.server";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";

/** Unknown URLs (through `[...rest]`) and every `notFound()` called by a page. */
export default async function NotFound() {
  const [t, user] = await Promise.all([getTranslations("errors.notFound"), getCurrentUser()]);
  return (
    <>
      <title>{t("title")}</title>
      <StatusPage
        code="404"
        title={t("title")}
        description={t("description")}
        actions={
          <Button asChild>
            <Link href={homePath(user)}>{t("backHome")}</Link>
          </Button>
        }
      />
    </>
  );
}
