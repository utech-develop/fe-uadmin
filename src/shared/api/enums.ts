/**
 * Values the backend accepts. Its OpenAPI document does not list them; they
 * were confirmed on 17/12/2026 by sending candidates to its validators
 * (docs/api/backend-contract.md). Statuses the backend sets by itself are not
 * here: show those through the `*Labels` helpers, which fall back to the raw value.
 */
export const EVENT_KINDS = ["TOUR", "EVENT", "OTHER"] as const;
export const TASK_STATUSES = ["TODO", "DOING", "DONE"] as const;
export const ATTENDANCE_STATUSES = ["PRESENT", "LATE", "ABSENT", "EXCUSED"] as const;
export const REMINDER_TARGETS = ["ALL", "NOT_CHECKED"] as const;
export const REMINDER_CHANNELS = ["APP", "SMS"] as const;
export const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;

export const DEPARTURE_STATUSES = ["OPEN", "CLOSED", "CANCELLED"] as const;
export const BOOKING_STATUSES = ["CONFIRMED", "PAID", "CANCELLED", "EXPIRED"] as const;
/** Proposed (mock backend only): how a tour is sold, and the life of a private tour quote. */
/** What a company does, picked at sign-up. Travel agencies must send their travel licence. */
export const ORG_TYPES = ["TRAVEL_DOMESTIC", "TRAVEL_INTL", "AGENCY", "EVENT", "OTHER"] as const;
export const TRAVEL_ORG_TYPES: readonly string[] = ["TRAVEL_DOMESTIC", "TRAVEL_INTL"];
export const SALE_MODES = ["JOIN", "PRIVATE", "BOTH"] as const;
export const QUOTE_STATUSES = ["NEW", "QUOTED", "ACCEPTED", "DEPOSITED", "DONE", "LOST"] as const;
export const QUOTE_PRICING = ["PER_PERSON", "TOTAL"] as const;
export const GUIDE_STATUSES = ["DRAFT", "PUBLISHED", "HIDDEN"] as const;
export const INCLUSION_KINDS = ["INCLUDED", "EXCLUDED"] as const;

/** Proposed (mock backend only): system administration. */
export const SYSTEM_ACCOUNT_TYPES = ["PERSONAL", "ORG", "ADMIN"] as const;
export const AUDIT_KINDS = ["ACCOUNT", "AUTH", "SETTING", "NOTIFICATION", "DATA", "SYSTEM"] as const;
export const SMS_PROVIDERS = ["VIETTEL", "VNPT", "ESMS"] as const;

export const SETTING_KINDS = ["DEPARTMENT", "POSITION", "EVENT_ROLE"] as const;
export const EMPLOYEE_ROLES = ["MANAGER", "OPERATOR", "GUIDE"] as const;
export const EMPLOYEE_STATUSES = ["ACTIVE", "ON_LEAVE", "LOCKED", "LEFT"] as const;
/** X full day, H half day, M late, T on tour, P approved leave, V absent without leave. */
export const WORK_MARKS = ["X", "H", "M", "T", "P", "V"] as const;
export const SCHEDULE_KINDS = ["EVENT", "SHIFT", "BUSY"] as const;
/** For papers added by link. Files of a verification round use `REP_ID` for the representative instead of `OWNER_ID`. */
export const DOCUMENT_KINDS = ["BUSINESS_REG", "TRAVEL_LICENSE", "OWNER_ID", "OTHER"] as const;
export const PAYMENT_METHODS = ["VIETQR", "CARD"] as const;
export const BILLING_CYCLES = ["MONTH", "YEAR"] as const;

export type EventKind = (typeof EVENT_KINDS)[number];
export type TaskStatus = (typeof TASK_STATUSES)[number];
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];
export type ReminderTarget = (typeof REMINDER_TARGETS)[number];
export type ReminderChannel = (typeof REMINDER_CHANNELS)[number];
export type Gender = (typeof GENDERS)[number];
export type DepartureStatus = (typeof DEPARTURE_STATUSES)[number];
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export type OrgType = (typeof ORG_TYPES)[number];
export type SaleMode = (typeof SALE_MODES)[number];
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];
export type QuotePricing = (typeof QUOTE_PRICING)[number];
export type GuideStatus = (typeof GUIDE_STATUSES)[number];
export type InclusionKind = (typeof INCLUSION_KINDS)[number];
export type SystemAccountType = (typeof SYSTEM_ACCOUNT_TYPES)[number];
export type AuditKind = (typeof AUDIT_KINDS)[number];
export type SmsProvider = (typeof SMS_PROVIDERS)[number];
export type SettingKind = (typeof SETTING_KINDS)[number];
export type EmployeeRole = (typeof EMPLOYEE_ROLES)[number];
export type EmployeeStatus = (typeof EMPLOYEE_STATUSES)[number];
export type WorkMark = (typeof WORK_MARKS)[number];
export type ScheduleKind = (typeof SCHEDULE_KINDS)[number];
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type BillingCycle = (typeof BILLING_CYCLES)[number];

/** Narrows a status string from the backend to one of the known values. */
export function isOneOf<T extends string>(values: readonly T[], value: string | null | undefined): value is T {
  return value != null && (values as readonly string[]).includes(value);
}
