import type { KnownPermission } from "@/shared/auth/types";

/**
 * Every backend endpoint the browser may reach through `/api/bff`, and what
 * the server checks first. A call that matches no row is refused, so a new
 * endpoint always needs a decision here (ADR 0009).
 *
 * `:company` is the literal `me` for workspace accounts and an id for system
 * administrators. `:event` and `:quote` must belong to the caller. Other
 * `:name` segments are passed on.
 */
export type BffRule = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  /** Needed by organisation and personal accounts. Omitted: they may not call it. */
  user?: KnownPermission;
  /** Needed by system administrators. Omitted: they may not call it. */
  admin?: KnownPermission;
  /**
   * Body field that receives the caller's backend user id, whatever the browser sent.
   * `approverId` receives the id of the owner in the staff list instead.
   */
  actorBody?: "actorUserId" | "checkedBy" | "approverId";
  /** Query parameter that receives the caller's backend user id. */
  actorQuery?: "actorUserId";
  /** `:company` is any company's id, for calls the backend checks by itself (an invitation token). */
  anyCompany?: true;
  /** `events`: list and create are limited to the caller. `booking`: the booking must be the company's. */
  scope?: "events" | "booking";
  /** Adds X-Settlement-Key from the server environment. */
  settlement?: true;
  multipart?: true;
  /** Answers with a file to open in a browser tab, not with JSON. `cached`: a public one that never changes. */
  download?: true | "cached";
};

// Server-only authentication endpoints. Never expose them through the browser BFF.
export const ADMIN_AUTH_PATHS = {
  requestOtp: "auth/admin/otp",
  verifyOtp: "auth/admin/verify",
  refresh: "auth/admin/session/refresh",
  logout: "auth/admin/session/logout",
  me: "auth/admin/me",
} as const;

/** Server-only sign-up endpoints: details first, then the phone code creates the account. */
export const SIGNUP_PATHS = {
  start: "signups",
  confirm: (signupId: number) => `signups/${signupId}/confirm`,
} as const;

const actorBody = "actorUserId";
const actorQuery = "actorUserId";

export const BFF_RULES: readonly BffRule[] = [
  { method: "GET", path: "sales/me", user: "sale:read", actorQuery },
  { method: "POST", path: "sales/me/join", user: "sale:read", actorBody },
  { method: "POST", path: "sales/me/demo-approval", user: "sale:read", actorBody },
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
  { method: "POST", path: "tours/:id/publish", user: "tour:manage", actorQuery },
  { method: "POST", path: "tours/:id/hide", user: "tour:manage", actorQuery },
  { method: "POST", path: "tours/:id/show", user: "tour:manage", actorQuery },
  { method: "POST", path: "companies/:company/tour-images", user: "tour:manage", multipart: true },
  { method: "GET", path: "companies/:company/tour-images/:file", user: "tour:read", download: "cached" },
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

  // Private tour quotes
  { method: "GET", path: "companies/:company/quote-requests", user: "booking:manage" },
  { method: "GET", path: "quote-requests/:quote/quotations", user: "booking:manage" },
  { method: "POST", path: "quote-requests/:quote/quotations", user: "booking:manage", actorBody },
  { method: "POST", path: "quote-requests/:quote/status", user: "booking:manage", actorQuery },
  { method: "POST", path: "quote-requests/:quote/event", user: "booking:manage", actorQuery },

  // Proposed: only the mock backend answers these yet (docs/api/backend-contract.md).
  { method: "GET", path: "tours/companies/:company", user: "tour:read" },
  { method: "GET", path: "tours/companies/:company/:slug", user: "tour:read" },
  {
    method: "POST",
    path: "tours/:id/companies/:company/departures/:departure/event",
    user: "tour:manage",
    actorBody,
  },
  { method: "GET", path: "bookings/companies/:company", user: "booking:manage" },
  { method: "POST", path: "bookings/:code/ticket", user: "booking:manage", scope: "booking", actorBody },

  // Events
  { method: "GET", path: "events", user: "event:read", scope: "events" },
  { method: "POST", path: "events", user: "event:create", scope: "events" },
  // By code, for administrators only.
  { method: "GET", path: "events/:code", admin: "system.event:read" },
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
  { method: "PATCH", path: "companies/:company/verification/review", admin: "system.organization:manage", actorBody },
  { method: "GET", path: "companies/:company/verification/documents", admin: "system.organization:read" },
  {
    method: "GET",
    path: "companies/:company/verification/documents/:file",
    admin: "system.organization:read",
    download: true,
  },
  // The latest round: administrators review it, the company goes on filling it in.
  {
    method: "GET",
    path: "companies/:company/verification",
    user: "organization:read",
    admin: "system.organization:read",
  },
  { method: "PUT", path: "companies/:company/verification/draft", user: "organization:manage" },
  { method: "POST", path: "companies/:company/verification/submit", user: "organization:manage" },
  { method: "POST", path: "companies/:company/verification/documents", user: "organization:manage", multipart: true },

  { method: "GET", path: "travel-companies/:slug", admin: "system.organization:read" },

  // System. Every account type may read its overview, so that permission stands for "signed in".
  // The real backend takes the reader from the token; the actor is for the mock one, which has no token.
  {
    method: "GET",
    path: "system/notifications",
    user: "overview:read",
    admin: "system.overview:read",
    actorQuery,
  },
  {
    method: "GET",
    path: "system/notifications/unread-count",
    user: "overview:read",
    admin: "system.overview:read",
    actorQuery,
  },
  {
    method: "POST",
    path: "system/notifications/read-all",
    user: "overview:read",
    admin: "system.overview:read",
    actorQuery,
  },
  {
    method: "PATCH",
    path: "system/notifications/:id/read",
    user: "overview:read",
    admin: "system.overview:read",
    actorQuery,
  },
  { method: "POST", path: "system/admin/notifications", admin: "system.account:manage" },
  { method: "GET", path: "system/admin/settings", admin: "system.setting:manage" },
  { method: "PUT", path: "system/admin/settings/:key", admin: "system.setting:manage" },

  // Proposed: system administration; only the mock backend answers these yet.
  { method: "GET", path: "admin/overview", admin: "system.overview:read" },
  { method: "GET", path: "admin/organizations", admin: "system.organization:read" },
  { method: "GET", path: "admin/organizations/:id", admin: "system.organization:read" },
  { method: "POST", path: "admin/organizations", admin: "system.organization:manage", actorBody },
  { method: "PATCH", path: "admin/organizations/:id/status", admin: "system.organization:manage", actorBody },
  { method: "PATCH", path: "admin/organizations/:id/sms-quota", admin: "system.organization:manage", actorBody },
  { method: "GET", path: "admin/accounts", admin: "system.account:read" },
  { method: "GET", path: "admin/accounts/:id", admin: "system.account:read", actorQuery },
  { method: "POST", path: "admin/accounts", admin: "system.account:manage", actorBody },
  { method: "PATCH", path: "admin/accounts/:id/status", admin: "system.account:manage", actorBody },
  { method: "PATCH", path: "admin/accounts/:id/type", admin: "system.account:manage", actorBody },
  { method: "POST", path: "admin/accounts/:id/invitation", admin: "system.account:manage", actorBody },
  { method: "GET", path: "admin/events", admin: "system.event:read" },
  { method: "GET", path: "admin/audit-log", admin: "system.audit:read" },

  // Proposed: the caller's own profile. Every account type may read its overview, so that permission stands for "signed in".
  { method: "GET", path: "users/me", user: "overview:read", admin: "system.overview:read", actorQuery },
  { method: "PATCH", path: "users/me", user: "overview:read", admin: "system.overview:read", actorBody },
  { method: "POST", path: "users/me/phone", user: "overview:read", admin: "system.overview:read", actorBody },
  {
    method: "POST",
    path: "users/me/phone/confirmation",
    user: "overview:read",
    admin: "system.overview:read",
    actorBody,
  },

  // Staff
  { method: "GET", path: "companies/:company/employees", user: "staff:read", admin: "system.organization:read" },
  { method: "POST", path: "companies/:company/employees", user: "staff:manage" },
  { method: "POST", path: "companies/:company/employees/import", user: "staff:manage", multipart: true },
  { method: "GET", path: "companies/:company/employees/:employee", user: "staff:read" },
  { method: "PATCH", path: "companies/:company/employees/:employee", user: "staff:manage" },
  { method: "GET", path: "companies/:company/employees/:employee/tasks", user: "staff:read" },
  { method: "PUT", path: "companies/:company/employees/:employee/attendance", user: "attendance:manage" },
  { method: "POST", path: "companies/:company/employees/:employee/clock", user: "attendance:manage" },
  { method: "POST", path: "companies/:company/employees/:employee/requests", user: "attendance:manage" },
  // The caller is not in the company yet: the backend matches the token with the account's phone number.
  {
    method: "POST",
    path: "companies/:company/invitations/accept",
    user: "overview:read",
    actorBody,
    anyCompany: true,
  },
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
