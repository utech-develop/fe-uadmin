/**
 * Who owns the account: Ovenote system administrators, members of a
 * business/organisation, or a person running events alone.
 */
export const ACCOUNT_TYPES = ["admin", "org", "personal", "sale"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

/** Role inside an organisation. Only the demo accounts have one; accounts of the backend do not (ADR 0014). */
export type OrgRole = "owner" | "manager" | "operator" | "guide";

export type WorkspacePermission =
  | "overview:read"
  | "sale:read"
  | "event:read"
  | "event:create"
  | "event:update"
  | "checkin:update"
  | "notification:read"
  | "notification:send"
  | "stats:read"
  | "staff:read"
  | "staff:manage"
  | "attendance:read"
  | "attendance:manage"
  | "schedule:read"
  | "organization:read"
  | "organization:manage"
  | "tour:read"
  | "tour:manage"
  | "booking:manage"
  | "billing:read"
  | "billing:manage";

export const SYSTEM_PERMISSIONS = [
  "system.overview:read",
  "system.organization:read",
  "system.organization:manage",
  "system.account:read",
  "system.account:manage",
  "system.event:read",
  "system.audit:read",
  "system.setting:manage",
  "system.tour:review",
  "system.guide:manage",
  "system.billing:manage",
] as const;
export type SystemPermission = (typeof SYSTEM_PERMISSIONS)[number];

/** Everything a business account may do: each company has a single account (ADR 0014). */
export const OWNER_PERMISSIONS = [
  "overview:read",
  "event:read",
  "event:create",
  "event:update",
  "checkin:update",
  "notification:read",
  "notification:send",
  "stats:read",
  "staff:read",
  "staff:manage",
  "attendance:read",
  "attendance:manage",
  "schedule:read",
  "organization:read",
  "organization:manage",
  "tour:read",
  "tour:manage",
  "booking:manage",
  "billing:read",
  "billing:manage",
] as const satisfies readonly WorkspacePermission[];

/** A person running events alone. */
export const PERSONAL_PERMISSIONS = [
  "overview:read",
  "event:read",
  "event:create",
  "event:update",
  "checkin:update",
  "notification:read",
  "notification:send",
] as const satisfies readonly WorkspacePermission[];

export type KnownPermission = WorkspacePermission | SystemPermission;

/** Permissions come with the account; unknown ones are kept as plain strings. */
export type Permission = KnownPermission | (string & {});

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  /** Sign-in number, when the backend sends it. */
  phone?: string;
  accountType: AccountType;
  organization: { id: string; name: string } | null;
  orgRole: OrgRole | null;
  permissions: Permission[];
  canChangePassword: boolean;
};
