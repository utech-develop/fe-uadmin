import { hasPermission } from "./permissions";
import type { CurrentUser, KnownPermission } from "./types";

type RouteRule = { path: string; permission: KnownPermission };

/**
 * Permission needed to open a page, by path prefix (without locale). The
 * longest matching prefix wins; "/" matches only the home page. Pages not
 * listed (`/account/*`, `/forbidden`) need a signed-in user and nothing more.
 *
 * The proxy blocks by this table and the sidebar hides by it, so a menu item
 * can never point at a page the user may not open.
 */
export const ROUTE_RULES: readonly RouteRule[] = [
  { path: "/", permission: "overview:read" },
  { path: "/events", permission: "event:read" },
  { path: "/events/new", permission: "event:create" },
  { path: "/tours", permission: "tour:read" },
  { path: "/tours/new", permission: "tour:manage" },
  { path: "/bookings", permission: "booking:manage" },
  { path: "/quotes", permission: "booking:manage" },
  { path: "/check-in", permission: "checkin:update" },
  { path: "/notifications", permission: "notification:read" },
  { path: "/stats", permission: "stats:read" },
  { path: "/search", permission: "event:read" },
  { path: "/hr/staff", permission: "staff:read" },
  { path: "/hr/attendance", permission: "attendance:read" },
  { path: "/hr/schedule", permission: "schedule:read" },
  { path: "/organization", permission: "organization:read" },
  { path: "/verification", permission: "organization:manage" },
  { path: "/organization/billing", permission: "billing:read" },
  { path: "/admin", permission: "system.overview:read" },
  { path: "/admin/organizations", permission: "system.organization:read" },
  { path: "/admin/tours", permission: "system.tour:review" },
  { path: "/admin/guides", permission: "system.guide:manage" },
  { path: "/admin/accounts", permission: "system.account:read" },
  { path: "/admin/events", permission: "system.event:read" },
  { path: "/admin/audit-log", permission: "system.audit:read" },
  { path: "/admin/settings", permission: "system.setting:manage" },
];

/** True when `pathname` is `path` or below it. "/" only matches itself. */
export function matchesPath(pathname: string, path: string): boolean {
  if (pathname === path) return true;
  return path !== "/" && pathname.startsWith(`${path}/`);
}

export function canAccessPath(user: CurrentUser | null | undefined, pathname: string): boolean {
  if (!user) return false;
  const rule = ROUTE_RULES.filter((item) => matchesPath(pathname, item.path)).sort(
    (a, b) => b.path.length - a.path.length,
  )[0];
  return rule ? hasPermission(user, rule.permission) : true;
}

/** First page after sign-in: each kind of account has its own overview. */
export function homePath(user: Pick<CurrentUser, "accountType"> | null | undefined): string {
  return user?.accountType === "admin" ? "/admin" : "/";
}
