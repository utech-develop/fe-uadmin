import { z } from "zod";

import type { VerificationDraft } from "@/shared/api/contract";
import { TRAVEL_ORG_TYPES } from "@/shared/api/enums";
import { rules, type ValidationT } from "@/shared/utils/validation";

/** Parts of the verification, in order; the last one is review and send. */
export const VERIFY_STEPS = ["legal", "contact", "about", "documents", "submit"] as const;
export type VerifyStep = (typeof VERIFY_STEPS)[number];
export const FORM_STEPS = ["legal", "contact", "about"] as const;
export type FormStep = (typeof FORM_STEPS)[number];
export const isVerifyStep = (value: string | undefined): value is VerifyStep =>
  (VERIFY_STEPS as readonly string[]).includes(value ?? "");

export const VERIFY_FILES = ["BUSINESS_REG", "TRAVEL_LICENSE", "OWNER_ID"] as const;
export type VerifyFile = (typeof VERIFY_FILES)[number];
export const MAX_FILE_MB = 5;

/** Two-level addresses since 01/07/2025: 34 provinces and cities. */
export const PROVINCES = [
  "Hà Nội",
  "TP. Hồ Chí Minh",
  "Hải Phòng",
  "Đà Nẵng",
  "Huế",
  "Cần Thơ",
  "An Giang",
  "Bắc Ninh",
  "Cà Mau",
  "Cao Bằng",
  "Đắk Lắk",
  "Điện Biên",
  "Đồng Nai",
  "Đồng Tháp",
  "Gia Lai",
  "Hà Tĩnh",
  "Hưng Yên",
  "Khánh Hòa",
  "Lai Châu",
  "Lâm Đồng",
  "Lạng Sơn",
  "Lào Cai",
  "Nghệ An",
  "Ninh Bình",
  "Phú Thọ",
  "Quảng Ngãi",
  "Quảng Ninh",
  "Quảng Trị",
  "Sơn La",
  "Tây Ninh",
  "Thái Nguyên",
  "Thanh Hóa",
  "Tuyên Quang",
  "Vĩnh Long",
] as const;
export const BANKS = [
  "Vietcombank",
  "VietinBank",
  "BIDV",
  "Agribank",
  "Techcombank",
  "MB Bank",
  "ACB",
  "VPBank",
  "TPBank",
  "Sacombank",
  "HDBank",
  "VIB",
] as const;
export const COMPANY_SIZES = ["S", "M", "L", "XL"] as const;

/** What a company may use while it tries the app unverified. The system settings will own these. */
export const TRIAL_LIMITS = { events: 3, people: 100, sms: 500 };

export type VerifyT = (key: string) => string;

const digits = (value: string) => value.replace(/[\s.-]/g, "");
const text = (t: ValidationT, max: number) => z.string().trim().max(max, t("maxLength", { max }));
const required = (t: ValidationT, message: string, max = 200) =>
  z.string().trim().min(1, message).max(max, t("maxLength", { max }));

export function createStepSchemas(t: ValidationT, tv: VerifyT, thisYear: number) {
  const legal = z.object({
    taxCode: z
      .string()
      .trim()
      .min(1, tv("taxRequired"))
      .refine((value) => /^\d{10}(\d{3})?$/.test(digits(value)), tv("taxFormat")),
    legalName: required(t, tv("legalNameRequired")),
    shortName: text(t, 30),
    foundedYear: z
      .string()
      .trim()
      .refine((value) => !value || (/^\d{4}$/.test(value) && +value >= 1950 && +value <= thisYear), tv("yearRange")),
    size: z.string(),
    street: required(t, tv("streetRequired")),
    ward: required(t, tv("wardRequired")),
    province: z.string().min(1, tv("provinceRequired")),
  });
  const contact = z.object({
    repName: required(t, tv("repNameRequired"), 100),
    repTitle: required(t, tv("repTitleRequired"), 100),
    repPhone: rules.phoneVn(t),
    phone: z.string().refine((value) => /^0\d{9,10}$/.test(digits(value)), tv("companyPhone")),
    email: rules.email(t),
    hotline: z.string().refine((value) => !value.trim() || /^\d{4,11}$/.test(digits(value)), tv("hotlineFormat")),
    website: z
      .string()
      .trim()
      .refine((value) => !value || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value), tv("websiteFormat")),
    facebook: text(t, 200),
    zalo: text(t, 100),
    hours: text(t, 100),
  });
  const about = z
    .object({
      intro: text(t, 500),
      strengths: text(t, 200),
      bank: z.string(),
      accountNo: z.string(),
      accountName: text(t, 100),
      invoiceSame: z.boolean(),
      invoiceName: text(t, 200),
      invoiceTax: z.string(),
      invoiceAddress: text(t, 300),
      invoiceEmail: rules.optionalEmail(t),
    })
    .superRefine((values, context) => {
      const issue = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
      if (values.bank || values.accountNo.trim() || values.accountName) {
        if (!values.bank) issue("bank", tv("bankRequired"));
        if (!/^\d{6,19}$/.test(digits(values.accountNo))) issue("accountNo", tv("accountFormat"));
        if (!values.accountName) issue("accountName", tv("accountNameRequired"));
      }
      if (!values.invoiceSame) {
        if (!values.invoiceName) issue("invoiceName", tv("invoiceNameRequired"));
        if (!/^\d{10}(\d{3})?$/.test(digits(values.invoiceTax))) issue("invoiceTax", tv("taxFormat"));
      }
    });
  return { legal, contact, about };
}

export type StepSchemas = ReturnType<typeof createStepSchemas>;
export type StepValues = {
  legal: z.infer<StepSchemas["legal"]>;
  contact: z.infer<StepSchemas["contact"]>;
  about: z.infer<StepSchemas["about"]>;
};

/** Draft values for one step, with the defaults the form needs. */
export function stepDefaults<S extends FormStep>(step: S, draft: VerificationDraft, email: string): StepValues[S] {
  const get = (key: string) => {
    const value = draft.values[key];
    return typeof value === "string" ? value : "";
  };
  const pick = (...keys: string[]) => Object.fromEntries(keys.map((key) => [key, get(key)]));
  const values = {
    legal: pick("taxCode", "legalName", "shortName", "foundedYear", "size", "street", "ward", "province"),
    contact: {
      ...pick("repName", "repTitle", "repPhone", "phone", "hotline", "website", "facebook", "zalo", "hours"),
      email: get("email") || email,
    },
    about: {
      ...pick(
        "intro",
        "strengths",
        "bank",
        "accountNo",
        "accountName",
        "invoiceName",
        "invoiceTax",
        "invoiceAddress",
        "invoiceEmail",
      ),
      invoiceSame: draft.values.invoiceSame !== false,
    },
  };
  return values[step] as StepValues[S];
}

export const isTravelCompany = (types: string[]) => types.some((type) => TRAVEL_ORG_TYPES.includes(type));
export const requiredFiles = (types: string[]): VerifyFile[] =>
  isTravelCompany(types) ? ["BUSINESS_REG", "TRAVEL_LICENSE"] : ["BUSINESS_REG"];
export const filesDone = (draft: VerificationDraft) => requiredFiles(draft.types).every((kind) => draft.files[kind]);
export const stepDone = (draft: VerificationDraft, step: VerifyStep) => step !== "submit" && draft.done.includes(step);
export const firstTodo = (draft: VerificationDraft): VerifyStep =>
  VERIFY_STEPS.find((step) => step !== "submit" && !stepDone(draft, step)) ?? "submit";
export { needsVerification } from "@/shared/data/company";
export const digitsOf = digits;

/** Answers saved with a verification round. The backend keeps them as text and does not check their shape. */
export function parseSnapshot(json: string | null): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(json ?? "");
    return typeof value === "object" && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}
