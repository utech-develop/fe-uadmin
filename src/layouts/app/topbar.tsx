"use client";

import { useTranslations } from "next-intl";
import { Suspense, type ReactNode } from "react";

import { canAccessPath } from "@/shared/auth/access";
import type { CurrentUser } from "@/shared/auth/types";
import type { ShellActivity } from "@/shared/shell/types";
import { SearchInput } from "@/shared/ui/search-input";

import { AccountMenu } from "./account-menu";
import { ActivityPopover } from "./activity-popover";
import { GlobalSearch } from "./global-search";

type TopbarProps = {
  user: CurrentUser;
  activities: ShellActivity[];
  /** Buttons that open or collapse the sidebar. */
  children: ReactNode;
};

export function Topbar({ user, activities, children }: TopbarProps) {
  const t = useTranslations("shell");
  // System administrators have neither search nor activity in the prototype.
  const isWorkspace = user.accountType !== "admin";
  return (
    <header className="z-20 flex items-center gap-2 border-b bg-card px-4 py-2.5 shell:sticky shell:top-0 shell:gap-3 shell:px-7">
      {children}
      {isWorkspace && canAccessPath(user, "/search") ? (
        <Suspense fallback={<SearchInput label={t("search")} placeholder={t("searchPlaceholder")} disabled />}>
          <GlobalSearch />
        </Suspense>
      ) : null}
      <div className="ml-auto flex shrink-0 items-center gap-2 shell:gap-3">
        {isWorkspace ? <ActivityPopover activities={activities} /> : null}
        <AccountMenu user={user} />
      </div>
    </header>
  );
}
