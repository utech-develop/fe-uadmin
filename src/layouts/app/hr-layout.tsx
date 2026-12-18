"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { canAccessPath } from "@/shared/auth/access";
import { useCurrentUser } from "@/shared/auth/use-permission";
import { useLeaveRequestsQuery } from "@/shared/data/company";
import { usePathname } from "@/shared/i18n/navigation";
import { LinkTabs } from "@/shared/ui/link-tabs";
import { PageHeader } from "@/shared/ui/page-header";

import { HR_NAV } from "./navigation";

/** Shared heading and tabs of Nhân viên, Chấm công and Lịch phân công. The pages add no `h1` of their own. */
export function HrLayout({ children }: { children: ReactNode }) {
  const t = useTranslations("hr");
  const tNav = useTranslations("nav");
  const pathname = usePathname();
  const { user } = useCurrentUser();
  const pending = useLeaveRequestsQuery().data?.filter((item) => item.status === "PENDING").length;
  const tabs = HR_NAV.filter((item) => canAccessPath(user, item.href)).map((item) => ({
    href: item.href,
    label: tNav(item.key),
    icon: <item.icon aria-hidden="true" />,
    count: item.badge === "attendance" ? pending : undefined,
  }));
  // The page of one employee has its own heading.
  if (!tabs.some((tab) => tab.href === pathname)) return children;
  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <LinkTabs label={t("title")} tabs={tabs} />
      {children}
    </>
  );
}
