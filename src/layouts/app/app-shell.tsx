"use client";

import { PanelLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ReactNode } from "react";

import type { CurrentUser } from "@/shared/auth/types";
import { SIDEBAR_COOKIE } from "@/shared/config/ui-cookies";
import { usePathname } from "@/shared/i18n/navigation";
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

  const toggleClass = "border-border text-foreground-soft aria-expanded:bg-card aria-expanded:hover:bg-muted";
  const collapseLabel = collapsed ? t("expandMenu") : t("collapseMenu");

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

      <aside className="sticky top-0 hidden h-dvh overflow-hidden border-r border-sidebar-border bg-sidebar shell:block">
        <Sidebar user={user} summary={summary} collapsed={collapsed} />
      </aside>

      <Sheet open={isDrawerOpen} onOpenChange={(open) => setDrawerPath(open ? pathname : null)}>
        <SheetContent side="left" className="w-70! max-w-[86vw]! gap-0 bg-sidebar">
          <SheetTitle className="sr-only">{t("menuTitle")}</SheetTitle>
          <SheetDescription className="sr-only">{t("navigation")}</SheetDescription>
          <Sidebar user={user} summary={summary} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-col">
        <Topbar user={user} activities={summary.activities}>
          <Button
            variant="outline"
            size="icon"
            className={cn(toggleClass, "hidden shell:inline-flex")}
            onClick={() => {
              setCollapsed(!collapsed);
              rememberCollapsed(!collapsed);
            }}
            aria-expanded={!collapsed}
            aria-label={collapseLabel}
            title={collapseLabel}
          >
            <PanelLeftIcon aria-hidden="true" className="size-4.5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className={cn(toggleClass, "shell:hidden")}
            onClick={() => setDrawerPath(pathname)}
            aria-haspopup="dialog"
            aria-expanded={isDrawerOpen}
            aria-label={t("openMenu")}
          >
            <PanelLeftIcon aria-hidden="true" className="size-4.5" />
          </Button>
        </Topbar>
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto flex w-full max-w-420 flex-1 flex-col gap-5 px-4 pt-5 pb-12 outline-none! shell:px-7 shell:pt-6"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
