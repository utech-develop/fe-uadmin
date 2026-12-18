"use client";

import { useTranslations } from "next-intl";

import { homePath } from "@/shared/auth/access";
import type { CurrentUser } from "@/shared/auth/types";
import { Link, usePathname } from "@/shared/i18n/navigation";
import type { ShellSummary } from "@/shared/shell/types";
import { Badge } from "@/shared/ui/badge";
import { ProgressBar } from "@/shared/ui/progress-bar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";
import { cn } from "@/shared/utils/cn";

import { Logo } from "../logo";
import { activeHref, visibleNav, type NavGroup, type NavLeaf } from "./navigation";

const ACTIVE =
  "bg-sidebar-accent font-semibold text-sidebar-accent-foreground shadow-[inset_2px_0_0_var(--sidebar-primary)] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";

type NavRowProps = {
  href: string;
  icon?: NavLeaf["icon"];
  label: string;
  count?: number;
  countLabel?: string;
  current: boolean;
  /** Looks active without being the current page: a collapsed group around it. */
  highlighted?: boolean;
  level?: "top" | "sub";
  collapsed: boolean;
};

/** One menu row. Collapsed, the label moves to a tooltip and the counter becomes a dot. */
function NavRow({
  href,
  icon: Icon,
  label,
  count = 0,
  countLabel,
  current,
  highlighted = current,
  level = "top",
  collapsed,
}: NavRowProps) {
  const link = (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "relative flex items-center gap-3 rounded-md px-2.5 font-medium text-sidebar-foreground outline-offset-[-2px]! hover:bg-muted hover:text-foreground",
        level === "top" ? "min-h-10" : "min-h-9 text-[13.5px]",
        collapsed && "justify-center px-0",
        highlighted && ACTIVE,
      )}
    >
      {Icon ? <Icon aria-hidden="true" className="size-4.5 shrink-0" /> : null}
      <span className={collapsed ? "sr-only" : "truncate"}>{label}</span>
      {count > 0 ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              collapsed && "absolute top-2 right-2 size-1.75 rounded-full bg-warning ring-2 ring-sidebar",
              !collapsed && "ml-auto rounded-sm px-1.5 text-xs font-medium tabular-nums",
              !collapsed && level === "top" && "bg-sidebar-primary text-sidebar-primary-foreground",
              !collapsed && level === "sub" && "bg-warning-soft text-warning",
            )}
          >
            {collapsed ? null : count}
          </span>
          <span className="sr-only">, {countLabel}</span>
        </>
      ) : null}
    </Link>
  );
  if (!collapsed) return link;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function LiveCheckInCard({ live }: { live: NonNullable<ShellSummary["liveCheckIn"]> }) {
  const t = useTranslations("shell");
  const present = t("livePresent", { present: live.present, expected: live.expected });
  return (
    <Link
      href={live.href}
      className="flex shrink-0 flex-col gap-2 rounded-md border p-3 outline-offset-[-2px]! hover:border-primary"
    >
      <Badge variant="live">{t("live")}</Badge>
      <span className="leading-snug font-medium">{live.title}</span>
      <span className="text-[13px] text-foreground-soft tabular-nums">{present}</span>
      <ProgressBar value={live.present} max={live.expected} label={t("live")} valueText={present} />
    </Link>
  );
}

type SidebarProps = { user: CurrentUser; summary: ShellSummary; collapsed?: boolean };

/** Logo, menu and the live check-in card. Docked on desktop, inside the drawer on phones. */
export function Sidebar({ user, summary, collapsed = false }: SidebarProps) {
  const t = useTranslations("shell");
  const tNav = useTranslations("nav");
  const pathname = usePathname();
  const items = visibleNav(user);
  const active = activeHref(items, pathname);

  const countOf = (item: NavLeaf) => (item.badge ? (summary.badges[item.badge] ?? 0) : 0);
  const countLabelOf = (item: NavLeaf) => (item.badge ? t(`badge_${item.badge}`, { count: countOf(item) }) : undefined);

  function renderLeaf(item: NavLeaf, level: "top" | "sub" = "top") {
    return (
      <li key={item.href}>
        <NavRow
          href={item.href}
          icon={level === "top" ? item.icon : undefined}
          label={tNav(item.key)}
          count={countOf(item)}
          countLabel={countLabelOf(item)}
          current={item.href === active}
          level={level}
          collapsed={collapsed}
        />
      </li>
    );
  }

  function renderGroup(group: NavGroup) {
    const isOpen = group.children.some((child) => child.href === active);
    const pending = group.children.find((child) => countOf(child) > 0);
    return (
      <li key={group.key}>
        <NavRow
          href={group.children[0].href}
          icon={group.icon}
          label={tNav(group.key)}
          // Expanded, the counter is on the sub-item itself.
          count={collapsed && pending ? countOf(pending) : 0}
          countLabel={pending ? countLabelOf(pending) : undefined}
          current={false}
          highlighted={collapsed && isOpen}
          collapsed={collapsed}
        />
        {collapsed ? null : (
          <ul className="mt-0.5 mb-1 ml-5 flex flex-col gap-0.5 border-l pl-3">
            {group.children.map((child) => renderLeaf(child, "sub"))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <div className={cn("flex h-full min-h-0 flex-col gap-5 py-4", collapsed ? "px-2.5" : "px-3")}>
      <div className={cn("flex shrink-0 flex-col gap-2", collapsed ? "items-center" : "px-2")}>
        <Link href={homePath(user)} aria-label={t("homeLabel")} className="w-fit py-0.5">
          <Logo compact={collapsed} />
        </Link>
        {user.accountType === "admin" && !collapsed ? <Badge variant="info">{t("systemArea")}</Badge> : null}
      </div>
      <nav aria-label={t("navigation")} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <ul className="flex flex-col gap-0.5">
          {items.map((item) => ("children" in item ? renderGroup(item) : renderLeaf(item)))}
        </ul>
      </nav>
      {summary.liveCheckIn && !collapsed ? <LiveCheckInCard live={summary.liveCheckIn} /> : null}
    </div>
  );
}
