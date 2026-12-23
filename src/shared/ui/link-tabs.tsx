"use client";

import type { ReactNode } from "react";

import { useActiveInView } from "@/shared/hooks/use-active-in-view";
import { Link, usePathname } from "@/shared/i18n/navigation";
import { cn } from "@/shared/utils/cn";

export type LinkTab = {
  href: string;
  label: ReactNode;
  icon?: ReactNode;
  count?: number;
  /** Only an exact path match is active; use it for the first tab of a detail page (`/events/1`). */
  exact?: boolean;
};

/** Tabs that are pages of their own, so each one has a URL and the back button works. */
export function LinkTabs({ label, tabs, className }: { label: string; tabs: LinkTab[]; className?: string }) {
  const pathname = usePathname();
  const ref = useActiveInView<HTMLElement>(
    [pathname, ...tabs.map((tab) => tab.count ?? "")].join(),
    "[aria-current=page]",
  );
  return (
    <nav ref={ref} aria-label={label} className={cn("[scrollbar-width:none] overflow-x-auto border-b", className)}>
      <ul className="flex gap-1">
        {tabs.map((tab) => {
          const active = pathname === tab.href || (!tab.exact && pathname.startsWith(`${tab.href}/`));
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className="flex min-h-10.5 items-center gap-2 border-b-2 border-transparent px-3 font-medium whitespace-nowrap text-muted-foreground outline-offset-[-2px]! hover:text-foreground aria-[current=page]:border-primary aria-[current=page]:text-foreground [&_svg]:size-4"
              >
                {tab.icon}
                {tab.label}
                {tab.count ? (
                  <span className="rounded-sm bg-muted px-1.5 text-xs text-foreground-soft tabular-nums">
                    {tab.count}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
