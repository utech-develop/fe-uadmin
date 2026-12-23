"use client";

import { MenuIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ReactNode } from "react";

import type { CurrentUser } from "@/shared/auth/types";
import { SIDEBAR_COOKIE } from "@/shared/config/ui-cookies";
import { useCompanyQuery, useVerificationQuery, needsVerification } from "@/shared/data/company";
import { LoadingState } from "@/shared/ui/feedback/states";
import { canAccessPath } from "@/shared/auth/access";
import { usePathname, useRouter } from "@/shared/i18n/navigation";
import { useShellSummary } from "@/shared/shell/use-shell-summary";
import { Button } from "@/shared/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/shared/ui/sheet";
import { cn } from "@/shared/utils/cn";

import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

/** Same width as the `shell` breakpoint in globals.css. */
const DESKTOP_QUERY = "(min-width: 56.3125rem)";

/** A cookie, so the server renders the right width and the page does not jump. */
function rememberCollapsed(collapsed: boolean) {
  document.cookie = `${SIDEBAR_COOKIE}=${collapsed ? "collapsed" : "expanded"}; path=/; max-age=31536000; samesite=lax`;
}

type AppShellProps = {
  user: CurrentUser;
  defaultCollapsed: boolean;
  children: ReactNode;
};

/**
 * Frame of every signed-in page: sidebar (docked from 901px, a drawer below),
 * top bar and main area. Ctrl+B toggles whichever sidebar is in use.
 */
export function AppShell({ user, defaultCollapsed, children }: AppShellProps) {
  const t = useTranslations("shell");
  const pathname = usePathname();
  const router = useRouter();
  const company = useCompanyQuery();
  const check = user.accountType === "org" && canAccessPath(user, "/verification");
  const pending = check && !!company.data && needsVerification(company.data.verifyStatus);
  const draft = useVerificationQuery(pending);
  const waiting = check && (company.isPending || (pending && draft.isPending));
  const locked = pending && draft.data != null && !draft.data.skipped;
  const blocked =
    locked && pathname !== "/" && !pathname.startsWith("/verification") && !pathname.startsWith("/account/");
  useEffect(() => {
    if (blocked) router.replace("/");
  }, [blocked, router]);
  const summary = useShellSummary();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  /** Path on which the drawer was opened; navigating away closes it. */
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const isDrawerOpen = drawerPath === pathname;

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onKeyDown = (event: KeyboardEvent) => {
      const isShortcut = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
      if (!isShortcut || event.key.toLowerCase() !== "b") return;
      event.preventDefault();
      if (desktop.matches) {
        setCollapsed(!collapsed);
        rememberCollapsed(!collapsed);
      } else {
        setDrawerPath(isDrawerOpen ? null : pathname);
      }
    };
    const onResize = () => {
      if (desktop.matches) setDrawerPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
    };
  }, [collapsed, isDrawerOpen, pathname]);

  const sidebarProps = {
    user,
    summary,
    locked,
    waiting,
    showVerification: pending && !!draft.data,
  };

  return (
    <div
      className={cn(
        "grid min-h-dvh grid-cols-[minmax(0,1fr)] transition-[grid-template-columns] duration-200",
        collapsed ? "shell:grid-cols-[64px_minmax(0,1fr)]" : "shell:grid-cols-[248px_minmax(0,1fr)]",
      )}
    >
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-card px-3 py-2 font-medium focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t("skipToContent")}
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col overflow-hidden border-r border-sidebar-border bg-sidebar shell:flex">
        <Sidebar
          {...sidebarProps}
          collapsed={collapsed}
          onToggleCollapsed={() => {
            setCollapsed(!collapsed);
            rememberCollapsed(!collapsed);
          }}
        />
      </aside>

      <Sheet open={isDrawerOpen} onOpenChange={(open) => setDrawerPath(open ? pathname : null)}>
        <SheetContent side="left" className="w-70! max-w-[86vw]! gap-0 bg-sidebar">
          <SheetTitle className="sr-only">{t("menuTitle")}</SheetTitle>
          <SheetDescription className="sr-only">{t("navigation")}</SheetDescription>
          <Sidebar {...sidebarProps} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-col">
        <Topbar locked={locked || waiting} user={user} activities={summary.activities}>
          <Button
            variant="outline"
            size="icon"
            className="border-border text-foreground-soft aria-expanded:bg-card aria-expanded:hover:bg-muted shell:hidden"
            onClick={() => setDrawerPath(pathname)}
            aria-haspopup="dialog"
            aria-expanded={isDrawerOpen}
            aria-label={t("openMenu")}
          >
            <MenuIcon aria-hidden="true" className="size-4.5" />
          </Button>
        </Topbar>
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto flex w-full max-w-420 flex-1 flex-col gap-5 px-4 pt-5 pb-12 outline-none! shell:px-7 shell:pt-6"
        >
          {blocked || waiting ? <LoadingState label={t("navigation")} /> : children}
        </main>
      </div>
    </div>
  );
}
