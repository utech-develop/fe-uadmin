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
  locked: boolean;
  user: CurrentUser;
  activities: ShellActivity[];
  /** Mobile drawer trigger. */
  children: ReactNode;
};

export function Topbar({ locked, user, activities, children }: TopbarProps) {
  const t = useTranslations("shell");
  // Search and activity are about events: accounts that cannot read events, administrators included, have neither.
  // The bell itself is for everybody: it also holds the backend's messages.
  const isWorkspace = !locked && canAccessPath(user, "/search");
  return (
    <header className="z-20 flex items-center gap-2 border-b bg-card px-4 py-2.5 shell:sticky shell:top-0 shell:gap-3 shell:px-7">
      {children}
      {isWorkspace ? (
        <Suspense fallback={<SearchInput label={t("search")} placeholder={t("searchPlaceholder")} disabled />}>
          <GlobalSearch />
        </Suspense>
      ) : null}
      <div className="ml-auto flex shrink-0 items-center gap-2 shell:gap-3">
        <ActivityPopover activities={isWorkspace ? activities : null} />
        <AccountMenu user={user} locked={locked} />
      </div>
    </header>
  );
}
