import { z } from "zod";

import type { AdminOrganization, Company, CompanyDocument, Plan, Subscription } from "@/shared/api/contract";
import { DOCUMENT_KINDS, SETTING_KINDS } from "@/shared/api/enums";
import { todayIso } from "@/shared/utils/format";
import { rules, type ValidationT } from "@/shared/utils/validation";

/** `"me"` for the signed-in company, a number when an administrator opens one. */
export type CompanyRef = "me" | number;

const optional = (t: ValidationT, max: number) => z.string().trim().max(max, t("maxLength", { max }));

export function createProfileSchema(t: ValidationT) {
  return z.object({
    name: rules.requiredText(t, 200),
    slug: rules.slug(t, 80),
    taxCode: z
      .string()
      .trim()
      .regex(/^([\d-]{8,20})?$/, t("taxCode")),
    hotline: z
      .string()
      .trim()
      .min(1, t("required"))
      .regex(/^\+?\d{8,15}$/, t("hotline")),
    email: rules.optionalEmail(t),
    address: optional(t, 300),
    logoUrl: rules.optionalHttpsUrl(t),
    description: optional(t, 4000),
  });
}
export type ProfileInput = z.infer<ReturnType<typeof createProfileSchema>>;

export const profileDefaults = (company: Company): ProfileInput => ({
  name: company.name,
  slug: company.slug,
  taxCode: company.taxCode ?? "",
  hotline: company.hotline ?? "",
  email: company.email ?? "",
  address: company.address ?? "",
  logoUrl: company.logoUrl ?? "",
  description: company.description ?? "",
});

export function createDocumentSchema(t: ValidationT) {
  return z.object({
    kind: z.enum(DOCUMENT_KINDS),
    fileUrl: rules.httpsUrl(t),
    expiryDate: z.string().refine((value) => !value || value > todayIso(), t("inFuture")),
  });
}
export type DocumentInput = z.infer<ReturnType<typeof createDocumentSchema>>;

export function createSettingSchema(t: ValidationT) {
  return z.object({
    kind: z.enum(SETTING_KINDS),
    name: rules.requiredText(t, 120),
    /** Empty: made from the name. */
    code: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_-]{0,30}$/, t("code")),
  });
}
export type SettingInput = z.infer<ReturnType<typeof createSettingSchema>>;

export function createSettlementSchema(t: ValidationT) {
  return z.object({ transactionId: rules.requiredText(t, 100) });
}
export type SettlementInput = z.infer<ReturnType<typeof createSettlementSchema>>;

export function createInvoiceSchema(t: ValidationT) {
  return z.object({
    series: rules.requiredText(t, 20),
    number: rules.requiredText(t, 20),
    fileUrl: rules.httpsUrl(t),
  });
}
export type InvoiceInput = z.infer<ReturnType<typeof createInvoiceSchema>>;

/** Company added by an administrator, with the person who will own it. */
export function createOrganizationSchema(t: ValidationT) {
  return z.object({
    name: rules.requiredText(t, 200),
    taxCode: z
      .string()
      .trim()
      .min(1, t("required"))
      .regex(/^[\d-]{8,20}$/, t("taxCode")),
    email: rules.optionalEmail(t),
    address: optional(t, 300),
    ownerName: rules.requiredText(t, 100),
    ownerPhone: rules.phoneVn(t),
  });
}
export type OrganizationInput = z.infer<ReturnType<typeof createOrganizationSchema>>;
export const ORGANIZATION_DEFAULTS: OrganizationInput = {
  ...{ name: "", taxCode: "", email: "", address: "", ownerName: "", ownerPhone: "" },
};

export const createQuotaSchema = (t: ValidationT) => z.object({ smsQuota: rules.int(t, 0, 10_000_000) });
export type QuotaInput = z.infer<ReturnType<typeof createQuotaSchema>>;

/** Tabs above the company list. OTHER: never sent papers, or was rejected. */
export const ORGANIZATION_VIEWS = ["ACTIVE", "PENDING", "OTHER", "LOCKED"] as const;
export type OrganizationView = (typeof ORGANIZATION_VIEWS)[number];
export const ORGANIZATION_FILTER_DEFAULTS = { keyword: "", view: "" };
export const ORGANIZATION_SORT_FIELDS = ["name", "createdAt"] as const;

export function organizationView(item: Pick<AdminOrganization, "status" | "verifyStatus">): OrganizationView {
  if (item.status === "LOCKED") return "LOCKED";
  if (item.verifyStatus === "PENDING") return "PENDING";
  return item.verifyStatus === "VERIFIED" || item.verifyStatus === "APPROVED" ? "ACTIVE" : "OTHER";
}

/** Papers every travel company needs before it can be verified. */
export const REQUIRED_DOCUMENTS = ["BUSINESS_REG", "TRAVEL_LICENSE"] as const;

/** Days before an expiry date from which it is worth a warning. */
export const EXPIRY_WARNING_DAYS = 30;

/** Newest document of a kind: the one under review or in force. */
export const latestDocument = (documents: CompanyDocument[], kind: string) =>
  documents.filter((item) => item.kind === kind).sort((a, b) => b.id - a.id)[0];

/** Limit of `plan` that the company already exceeds, so moving to it cannot work. */
export function blockingLimit(plan: Plan, usage: Subscription): "employees" | "events" | null {
  if (plan.maxEmployees !== null && (usage.employees ?? 0) > plan.maxEmployees) return "employees";
  if (plan.maxActiveEvents !== null && (usage.activeEvents ?? 0) > plan.maxActiveEvents) return "events";
  return null;
}

/** Links from the backend are only opened when they are https. */
export const safeUrl = (url: string | null | undefined) => (url?.startsWith("https://") ? url : undefined);
