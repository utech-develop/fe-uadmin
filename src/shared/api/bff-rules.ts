import type { KnownPermission } from "@/shared/auth/types";

/**
 * Every backend endpoint the browser may reach through `/api/bff`, and what
 * the server checks first. A call that matches no row is refused, so a new
 * endpoint always needs a decision here (ADR 0009).
 *
 * `:company` is the literal `me` for workspace accounts and an id for system
 * administrators. `:event` must belong to the caller. Other `:name` segments
 * are passed on.
 */
export type BffRule = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  /** Needed by organisation and personal accounts. Omitted: they may not call it. */
  user?: KnownPermission;
  /** Needed by system administrators. Omitted: they may not call it. */
  admin?: KnownPermission;
  /** Body field that receives the caller's backend user id, whatever the browser sent. */
  actorBody?: "actorUserId" | "checkedBy" | "approverId" | "reviewerId";
  /** Query parameter that receives the caller's backend user id. */
  actorQuery?: "actorUserId";
  /** `events`: list and create are limited to the caller. `booking`: the booking must be the company's. */
  scope?: "events" | "booking";
  /** Adds X-Settlement-Key from the server environment. */
  settlement?: true;
  multipart?: true;
};

// Server-only authentication endpoints. Never expose them through the browser BFF.
export const ADMIN_AUTH_PATHS = {
  requestOtp: "auth/admin/otp",
  verifyOtp: "auth/admin/verify",
  logout: "auth/admin/session/logout",
  me: "auth/admin/me",
} as const;

const actorBody = "actorUserId";
const actorQuery = "actorUserId";

export const BFF_RULES: readonly BffRule[] = [
  // Catalogue reads shared by several screens.
  { method: "GET", path: "tours", user: "tour:read", admin: "system.tour:review" },
  { method: "GET", path: "tours/categories", user: "tour:read", admin: "system.tour:review" },
  { method: "GET", path: "destinations", user: "tour:read", admin: "system.guide:manage" },
  { method: "GET", path: "guides", admin: "system.guide:manage" },
  { method: "GET", path: "guides/categories", admin: "system.guide:manage" },
  { method: "GET", path: "guides/:slug", admin: "system.guide:manage" },
  { method: "GET", path: "companies/plans", user: "billing:read", admin: "system.organization:read" },

  // Tours
  { method: "POST", path: "tours/companies/:company", user: "tour:manage", actorBody },
  { method: "PUT", path: "tours/:id/companies/:company", user: "tour:manage", actorBody },
  { method: "PUT", path: "tours/:id/content", user: "tour:manage", actorBody },
  { method: "POST", path: "tours/:id/submit", user: "tour:manage", actorQuery },
  { method: "POST", path: "tours/admin/:id/review", admin: "system.tour:review", actorBody: "reviewerId" },
  { method: "GET", path: "tours/:id/departures", user: "tour:read", admin: "system.tour:review" },
  { method: "POST", path: "tours/:id/departures", user: "tour:manage", actorBody },
  { method: "PUT", path: "tours/:id/departures/:departure", user: "tour:manage", actorBody },
  { method: "PATCH", path: "tours/:id/departures/:departure/status", user: "tour:manage", actorBody },
  { method: "GET", path: "tours/:slug", user: "tour:read", admin: "system.tour:review" },
  { method: "POST", path: "guides/admin", admin: "system.guide:manage", actorBody },
  { method: "PUT", path: "guides/admin/:id", admin: "system.guide:manage", actorBody },

  // Bookings
  { method: "GET", path: "bookings/lookup", user: "booking:manage", scope: "booking" },
  { method: "PATCH", path: "bookings/:code/status", user: "booking:manage", scope: "booking", actorBody },

  // Events
  { method: "GET", path: "events", user: "event:read", scope: "events" },
  { method: "POST", path: "events", user: "event:create", scope: "events" },
  { method: "GET", path: "events/:event/stops", user: "event:read" },
  { method: "POST", path: "events/:event/stops", user: "event:update", actorBody },
  { method: "GET", path: "events/:event/stops/:stop/attendance", user: "event:read" },
  { method: "POST", path: "events/:event/stops/:stop/attendance", user: "checkin:update", actorBody: "checkedBy" },
  { method: "GET", path: "events/:event/stops/:stop/attendance/stats", user: "event:read" },
  { method: "GET", path: "events/:event/phases", user: "event:read" },
  { method: "POST", path: "events/:event/phases", user: "event:update", actorBody },
  { method: "GET", path: "events/:event/tasks", user: "event:read" },
  { method: "POST", path: "events/:event/tasks", user: "event:update", actorBody },
  { method: "PATCH", path: "events/:event/tasks/:task/status", user: "event:read", actorBody },
  { method: "GET", path: "events/:event/participants", user: "event:read" },
  { method: "POST", path: "events/:event/participants", user: "event:update", actorBody },
  { method: "POST", path: "events/:event/participants/:participant/ticket-sent", user: "event:update", actorQuery },
  { method: "GET", path: "events/:event/members", user: "event:read" },
  { method: "POST", path: "events/:event/members", user: "event:update", actorBody },
  { method: "GET", path: "events/:event/reminders", user: "notification:read" },
  { method: "POST", path: "events/:event/reminders", user: "notification:send", actorBody },
  { method: "PATCH", path: "events/:event/reminders/:reminder/cancel", user: "notification:send", actorQuery },

  // Company
  { method: "GET", path: "companies/pending", admin: "system.organization:read" },
  { method: "GET", path: "companies/:company", user: "organization:read", admin: "system.organization:read" },
  { method: "PUT", path: "companies/:company", user: "organization:manage", actorBody },
  { method: "GET", path: "companies/:company/settings", user: "organization:read" },
  { method: "PUT", path: "companies/:company/settings", user: "organization:manage" },
  { method: "GET", path: "companies/:company/policy", user: "attendance:read" },
  { method: "PUT", path: "companies/:company/policy", user: "attendance:manage" },
  { method: "GET", path: "companies/:company/documents", user: "organization:read", admin: "system.organization:read" },
  { method: "POST", path: "companies/:company/documents", user: "organization:manage", actorBody },
  { method: "PATCH", path: "companies/:company/verification", admin: "system.organization:manage", actorBody },

  // Staff
  { method: "GET", path: "companies/:company/employees", user: "staff:read", admin: "system.organization:read" },
  { method: "POST", path: "companies/:company/employees", user: "staff:manage" },
  { method: "POST", path: "companies/:company/employees/import", user: "staff:manage", multipart: true },
  { method: "GET", path: "companies/:company/employees/:employee", user: "staff:read" },
  { method: "PATCH", path: "companies/:company/employees/:employee", user: "staff:manage" },
  { method: "GET", path: "companies/:company/employees/:employee/tasks", user: "staff:read" },
  { method: "PUT", path: "companies/:company/employees/:employee/attendance", user: "attendance:manage" },
  { method: "GET", path: "companies/:company/attendance", user: "attendance:read" },
  { method: "GET", path: "companies/:company/attendance/today", user: "attendance:read" },
  { method: "GET", path: "companies/:company/requests", user: "attendance:read" },
  {
    method: "PATCH",
    path: "companies/:company/requests/:request",
    user: "attendance:manage",
    actorBody: "approverId",
  },
  { method: "GET", path: "companies/:company/schedules", user: "schedule:read" },
  { method: "POST", path: "companies/:company/schedules", user: "staff:manage" },
  { method: "DELETE", path: "companies/:company/schedules/:schedule", user: "staff:manage" },

  // Billing
  {
    method: "GET",
    path: "companies/:company/subscription",
    user: "organization:read",
    admin: "system.organization:read",
  },
  { method: "POST", path: "companies/:company/orders", user: "billing:manage" },
  { method: "GET", path: "companies/:company/payments", user: "billing:read", admin: "system.billing:manage" },
  { method: "GET", path: "companies/:company/invoices", user: "billing:read", admin: "system.billing:manage" },
  {
    method: "POST",
    path: "companies/:company/orders/:order/settlement",
    admin: "system.billing:manage",
    settlement: true,
  },
  { method: "PATCH", path: "companies/:company/invoices/:invoice", admin: "system.billing:manage", settlement: true },
];

export type BffMatch = { rule: BffRule; params: Record<string, string> };

/** First rule that fits. Literal rows (`tours/categories`) come before patterns (`tours/:slug`). */
export function matchBffRule(method: string, segments: readonly string[]): BffMatch | null {
  for (const rule of BFF_RULES) {
    if (rule.method !== method) continue;
    const parts = rule.path.split("/");
    if (parts.length !== segments.length) continue;
    const params: Record<string, string> = {};
    const fits = parts.every((part, index) => {
      if (!part.startsWith(":")) return part === segments[index];
      params[part.slice(1)] = segments[index];
      return true;
    });
    if (fits) return { rule, params };
  }
  return null;
}
