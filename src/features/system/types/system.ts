import { z } from "zod";

import type { AdminAccount, AdminEvent, SystemSettings } from "@/shared/api/contract";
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

export function settingsDefaults(settings: SystemSettings): SettingsInput {
  const provider = SMS_PROVIDERS.find((item) => item === settings.smsProvider) ?? SMS_PROVIDERS[0];
  return {
    smsProvider: provider,
    smsBrandname: settings.smsBrandname,
    smsMonthlyQuota: settings.smsMonthlyQuota,
    smsReminders: settings.smsReminders,
    otpTtlMinutes: settings.otpTtlMinutes,
    otpMaxAttempts: settings.otpMaxAttempts,
    otpLockMinutes: settings.otpLockMinutes,
    personalOpenEvents: settings.personalOpenEvents,
    organizationOpenEvents: settings.organizationOpenEvents,
    personalParticipants: settings.personalParticipants,
    organizationParticipants: settings.organizationParticipants,
    organizationSms: settings.organizationSms,
    defaultReminderMinutes: settings.defaultReminderMinutes,
  };
}
