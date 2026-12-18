import {
  BellIcon,
  BookOpenIcon,
  Building2Icon,
  CalendarDaysIcon,
  CalendarRangeIcon,
  ChartColumnIcon,
  ClipboardCheckIcon,
  CreditCardIcon,
  FlagIcon,
  HistoryIcon,
  HouseIcon,
  IdCardIcon,
  MapIcon,
  PlusIcon,
  ScanLineIcon,
  SettingsIcon,
  SlidersHorizontalIcon,
  TicketIcon,
  UserRoundIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import type messages from "@/locales/vi.json";
import { canAccessPath, matchesPath } from "@/shared/auth/access";
import type { CurrentUser } from "@/shared/auth/types";
import type { BadgeKey } from "@/shared/shell/types";

export type NavLeaf = {
  key: keyof (typeof messages)["nav"];
  href: string;
  icon: LucideIcon;
  badge?: BadgeKey;
};
/** A group links to its first visible child. */
export type NavGroup = Omit<NavLeaf, "href" | "badge"> & { children: NavLeaf[] };
export type NavItem = NavLeaf | NavGroup;

export const HR_NAV: NavLeaf[] = [
  { key: "staff", href: "/hr/staff", icon: IdCardIcon },
  { key: "attendance", href: "/hr/attendance", icon: ClipboardCheckIcon, badge: "attendance" },
  { key: "schedule", href: "/hr/schedule", icon: CalendarRangeIcon },
];

const WORKSPACE_NAV: NavItem[] = [
  { key: "overview", href: "/", icon: HouseIcon },
  { key: "events", href: "/events", icon: CalendarDaysIcon },
  { key: "checkIn", href: "/check-in", icon: ScanLineIcon },
  { key: "notifications", href: "/notifications", icon: BellIcon, badge: "notifications" },
  { key: "stats", href: "/stats", icon: ChartColumnIcon },
  { key: "tours", href: "/tours", icon: MapIcon },
  { key: "bookings", href: "/bookings", icon: TicketIcon },
  { key: "hr", icon: UsersIcon, children: HR_NAV },
  { key: "organizationProfile", href: "/organization/profile", icon: FlagIcon },
  { key: "organizationSettings", href: "/organization/settings", icon: SlidersHorizontalIcon },
  { key: "billing", href: "/organization/billing", icon: CreditCardIcon },
  { key: "eventCreate", href: "/events/new", icon: PlusIcon },
];

const ADMIN_NAV: NavItem[] = [
  { key: "adminOverview", href: "/admin", icon: HouseIcon },
  { key: "organizations", href: "/admin/organizations", icon: Building2Icon, badge: "organizations" },
  { key: "tourReview", href: "/admin/tours", icon: MapIcon },
  { key: "guides", href: "/admin/guides", icon: BookOpenIcon },
  { key: "accounts", href: "/admin/accounts", icon: UserRoundIcon },
  { key: "adminEvents", href: "/admin/events", icon: CalendarDaysIcon },
  { key: "auditLog", href: "/admin/audit-log", icon: HistoryIcon },
  { key: "adminSettings", href: "/admin/settings", icon: SettingsIcon },
];

/** Menu of this user. Who sees what comes from `ROUTE_RULES`, the same table the proxy uses. */
export function visibleNav(user: CurrentUser): NavItem[] {
  return (user.accountType === "admin" ? ADMIN_NAV : WORKSPACE_NAV).flatMap((item): NavItem[] => {
    if (!("children" in item)) return canAccessPath(user, item.href) ? [item] : [];
    const children = item.children.filter((child) => canAccessPath(user, child.href));
    return children.length ? [{ ...item, children }] : [];
  });
}

/** The most specific menu link for a path, so `/events/new` does not also light up "Sự kiện". */
export function activeHref(items: NavItem[], pathname: string): string | undefined {
  return items
    .flatMap((item) => ("children" in item ? item.children : [item]))
    .map((item) => item.href)
    .filter((href) => matchesPath(pathname, href))
    .sort((a, b) => b.length - a.length)[0];
}
