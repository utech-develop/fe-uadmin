import { z } from "zod";

import type messages from "@/locales/vi.json";

type ValidationKey = keyof (typeof messages)["validation"];

/** `useTranslations("validation")` or `getTranslations("validation")`. */
export type ValidationT = (key: ValidationKey, values?: Record<string, string | number>) => string;

/**
 * Reusable Zod rules with translated messages. Build schemas inside a
 * component (`createXSchema(t)`) so the messages follow the current locale.
 */
export const rules = {
  requiredText: (t: ValidationT, max = 255) =>
    z.string().trim().min(1, t("required")).max(max, t("maxLength", { max })),
  optionalText: (t: ValidationT, max = 1000) => z.string().trim().max(max, t("maxLength", { max })),
  requiredSelect: (t: ValidationT) => z.string().min(1, t("requiredSelect")),
  email: (t: ValidationT) =>
    z
      .string()
      .trim()
      .min(1, t("required"))
      .pipe(z.email(t("email"))),
  phoneVn: (t: ValidationT) =>
    z
      .string()
      .trim()
      .min(1, t("required"))
      .regex(/^0\d{9}$/, t("phone")),
  /** Empty or a phone number. */
  optionalPhoneVn: (t: ValidationT) =>
    z
      .string()
      .trim()
      .regex(/^(0\d{9})?$/, t("phone")),
  optionalEmail: (t: ValidationT) => z.union([z.literal(""), z.email(t("email"))]),
  /** Links shown as images or opened by others: https only, as the backend requires. */
  httpsUrl: (t: ValidationT, max = 500) =>
    z
      .string()
      .trim()
      .min(1, t("required"))
      .max(max, t("maxLength", { max }))
      .regex(/^https:\/\/\S+\.\S+$/, t("httpsUrl")),
  optionalHttpsUrl: (t: ValidationT, max = 500) =>
    z
      .string()
      .trim()
      .max(max, t("maxLength", { max }))
      .regex(/^(https:\/\/\S+\.\S+)?$/, t("httpsUrl")),
  slug: (t: ValidationT, max: number) =>
    z
      .string()
      .trim()
      .min(1, t("required"))
      .max(max, t("maxLength", { max }))
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, t("slug")),
  /** VND amount, whole and not negative; empty is allowed. */
  optionalAmount: (t: ValidationT) =>
    z
      .number()
      .int(t("integer"))
      .min(0, t("min", { min: 0 }))
      .optional(),
  int: (t: ValidationT, min: number, max: number) =>
    z
      .number({ error: t("required") })
      .int(t("integer"))
      .min(min, t("min", { min }))
      .max(max, t("max", { max })),
  password: (t: ValidationT) => z.string().min(1, t("required")),
  strongPassword: (t: ValidationT) =>
    z
      .string()
      .min(8, t("passwordStrength"))
      .regex(/[a-z]/, t("passwordStrength"))
      .regex(/[A-Z]/, t("passwordStrength"))
      .regex(/\d/, t("passwordStrength")),
};
