import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { canAccessPath } from "@/shared/auth/access";
import { getCurrentUser } from "@/shared/auth/session.server";
import { getShellSummary } from "@/shared/shell/shell-summary.server";
import { LinkTabs } from "@/shared/ui/link-tabs";
import { PageHeader } from "@/shared/ui/page-header";

import { HR_NAV } from "./navigation";

/** Shared heading and tabs of Nhân viên, Chấm công and Lịch phân công. The pages add no `h1` of their own. */
export async function HrLayout({ children }: { children: ReactNode }) {
  const [t, tNav, user] = await Promise.all([getTranslations("hr"), getTranslations("nav"), getCurrentUser()]);
  const summary = user ? await getShellSummary(user) : null;
  const tabs = HR_NAV.filter((item) => canAccessPath(user, item.href)).map((item) => ({
    href: item.href,
    label: tNav(item.key),
    icon: <item.icon aria-hidden="true" />,
    count: item.badge ? summary?.badges[item.badge] : undefined,
  }));
  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <LinkTabs label={t("title")} tabs={tabs} />
      {children}
    </>
  );
}
