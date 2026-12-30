import { z } from "zod";

import type { AdminAccount, AdminEvent, SystemSetting } from "@/shared/api/contract";
import { EMPLOYEE_ROLES, SMS_PROVIDERS, SYSTEM_ACCOUNT_TYPES } from "@/shared/api/enums";
import { formatDate } from "@/shared/utils/format";
import { rules, type ValidationT } from "@/shared/utils/validation";

/** Tabs above the account list; the last two cut across the types. */
export const ACCOUNT_VIEWS = ["PERSONAL", "ORG", "ADMIN", "LOCKED", "INVITED"] as const;
export type AccountView = (typeof ACCOUNT_VIEWS)[number];
export const ACCOUNT_FILTER_DEFAULTS = { keyword: "", view: "" };
export const ACCOUNT_SORT_FIELDS = ["fullName", "lastLoginAt"] as const;

export const inAccountView = (account: AdminAccount, view: string) =>
  !view || account.status === view || account.accountType === view;

export const EVENT_TIMINGS = ["live", "upcoming", "done"] as const;
export const EVENT_FILTER_DEFAULTS = { keyword: "", timing: "" };
export const EVENT_SORT_FIELDS = ["name", "startAt", "participants"] as const;

export const AUDIT_FILTER_DEFAULTS = { keyword: "", kind: "" };
export const AUDIT_SORT_FIELDS = ["at"] as const;

/** From this share of the monthly quota on, somebody has to act. */
export const SMS_WARNING_PERCENT = 80;

/** `20/12/2026 – 22/12/2026`, or one date for a one-day event. */
export function eventDates(event: Pick<AdminEvent, "startAt" | "endAt">): string {
  const [first, last] = [formatDate(event.startAt), formatDate(event.endAt)];
  return !last || first === last ? first || "—" : `${first} – ${last}`;
}

export function createAccountSchema(t: ValidationT) {
  return z
    .object({
      fullName: rules.requiredText(t, 100),
      phone: rules.phoneVn(t),
      accountType: z.enum(SYSTEM_ACCOUNT_TYPES),
      companyId: z.string(),
      orgRole: z.enum(EMPLOYEE_ROLES),
      sendInvitation: z.boolean(),
    })
    .refine((values) => values.accountType !== "ORG" || values.companyId, {
      path: ["companyId"],
      message: t("requiredSelect"),
    });
}
export type AccountInput = z.infer<ReturnType<typeof createAccountSchema>>;
export const ACCOUNT_DEFAULTS: AccountInput = {
  ...{ fullName: "", phone: "", accountType: "PERSONAL", companyId: "", orgRole: "GUIDE", sendInvitation: true },
};

/** A message to the bell of one account. */
export const createNoticeSchema = (t: ValidationT) =>
  z.object({ title: rules.requiredText(t, 200), body: rules.requiredText(t, 1000) });
export type NoticeInput = z.infer<ReturnType<typeof createNoticeSchema>>;
export const NOTICE_DEFAULTS: NoticeInput = { title: "", body: "" };

export const createEventCodeSchema = (t: ValidationT) => z.object({ code: rules.requiredText(t, 60) });
export type EventCodeInput = z.infer<ReturnType<typeof createEventCodeSchema>>;

const LIMIT = 100_000;

export function createSettingsSchema(t: ValidationT, messages: { brandname: string; personalTooHigh: string }) {
  return z
    .object({
      smsProvider: z.enum(SMS_PROVIDERS),
      smsBrandname: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z0-9]{3,11}$/, messages.brandname),
      smsMonthlyQuota: rules.int(t, 1, 100_000_000),
      smsReminders: z.boolean(),
      otpTtlMinutes: rules.int(t, 1, 15),
      otpMaxAttempts: rules.int(t, 1, 20),
      otpLockMinutes: rules.int(t, 1, 1440),
      personalOpenEvents: rules.int(t, 1, LIMIT),
      organizationOpenEvents: rules.int(t, 1, LIMIT),
      personalParticipants: rules.int(t, 1, LIMIT),
      organizationParticipants: rules.int(t, 1, LIMIT),
      organizationSms: rules.int(t, 1, 10_000_000),
      defaultReminderMinutes: rules.int(t, 1, 1440),
    })
    .superRefine((values, context) => {
      for (const [personal, organization] of [
        ["personalOpenEvents", "organizationOpenEvents"],
        ["personalParticipants", "organizationParticipants"],
      ] as const) {
        if (values[personal] > values[organization]) {
          context.addIssue({ code: "custom", path: [personal], message: messages.personalTooHigh });
        }
      }
    });
}
export type SettingsInput = z.infer<ReturnType<typeof createSettingsSchema>>;

type SettingField = keyof SettingsInput;

/**
 * Where each field is stored. The backend accepts any key and fixes no list,
 * so these names are this app's proposal (docs/api/backend-contract.md).
 */
const SETTING_KEYS: Record<SettingField, { key: string; group: SystemSetting["settingGroup"] }> = {
  smsProvider: { key: "sms_provider", group: "SMS" },
  smsBrandname: { key: "sms_brandname", group: "SMS" },
  smsMonthlyQuota: { key: "sms_monthly_quota", group: "SMS" },
  smsReminders: { key: "sms_reminders", group: "SMS" },
  otpTtlMinutes: { key: "otp_ttl_minutes", group: "GENERAL" },
  otpMaxAttempts: { key: "otp_max_attempts", group: "GENERAL" },
  otpLockMinutes: { key: "otp_lock_minutes", group: "GENERAL" },
  personalOpenEvents: { key: "personal_open_events", group: "QUOTA" },
  organizationOpenEvents: { key: "organization_open_events", group: "QUOTA" },
  personalParticipants: { key: "personal_participants", group: "QUOTA" },
  organizationParticipants: { key: "organization_participants", group: "QUOTA" },
  organizationSms: { key: "organization_sms", group: "QUOTA" },
  defaultReminderMinutes: { key: "default_reminder_minutes", group: "GENERAL" },
};
const SETTING_FIELDS = Object.keys(SETTING_KEYS) as SettingField[];

/** Suggested values for settings nobody has saved yet. */
const SETTINGS_DEFAULTS: SettingsInput = {
  ...{ smsProvider: SMS_PROVIDERS[0], smsBrandname: "OVENOTE", smsMonthlyQuota: 50_000, smsReminders: true },
  ...{ otpTtlMinutes: 5, otpMaxAttempts: 5, otpLockMinutes: 15 },
  ...{ personalOpenEvents: 3, organizationOpenEvents: 50, personalParticipants: 100, organizationParticipants: 500 },
  ...{ organizationSms: 10_000, defaultReminderMinutes: 30 },
};

/** SMS of a personal account each month. Not a setting: nobody can change it. */
export const PERSONAL_SMS = 500;

function parseSetting(field: SettingField, text: string | undefined): SettingsInput[SettingField] | undefined {
  if (text === undefined) return undefined;
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (field === "smsProvider") return SMS_PROVIDERS.find((item) => item === value);
  return typeof value === typeof SETTINGS_DEFAULTS[field] ? (value as SettingsInput[SettingField]) : undefined;
}

/** Values for the form, and how many of them are only suggestions. */
export function readSettings(rows: SystemSetting[]): { values: SettingsInput; missing: number } {
  const stored = SETTING_FIELDS.map((field) => {
    const row = rows.find((item) => item.key === SETTING_KEYS[field].key);
    return [field, parseSetting(field, row?.value)] as const;
  }).filter(([, value]) => value !== undefined);
  return {
    values: { ...SETTINGS_DEFAULTS, ...Object.fromEntries(stored) },
    missing: SETTING_FIELDS.length - stored.length,
  };
}

/** Settings whose stored value differs from the form, in the shape the backend takes. */
export function changedSettings(values: SettingsInput, rows: SystemSetting[]): Omit<SystemSetting, "id">[] {
  return SETTING_FIELDS.flatMap((field) => {
    const { key, group } = SETTING_KEYS[field];
    const row = rows.find((item) => item.key === key);
    if (parseSetting(field, row?.value) === values[field]) return [];
    return [{ key, value: JSON.stringify(values[field]), settingGroup: group, isPublic: row?.isPublic ?? false }];
  });
}
