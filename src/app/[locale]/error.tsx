"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { StatusPage } from "@/layouts/system/status-page";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";

/** 500 page for errors thrown while rendering a page. */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const t = useTranslations("errors.server");

  useEffect(() => {
    // Hook for error tracking (e.g. Sentry) when it is added.
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      code="500"
      title={t("title")}
      description={error.digest ? `${t("description")} (${error.digest})` : t("description")}
      actions={
        <>
          <Button onClick={() => retry()}>{t("retry")}</Button>
          <Button asChild variant="outline">
            <Link href="/">{t("backHome")}</Link>
          </Button>
        </>
      }
    />
  );
}
