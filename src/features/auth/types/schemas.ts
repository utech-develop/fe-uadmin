import { z } from "zod";

import { ORG_TYPES } from "@/shared/api/enums";
import { rules, type ValidationT } from "@/shared/utils/validation";

export { ORG_TYPES };

export function createLoginSchema(t: ValidationT) {
  return z.object({
    username: rules.requiredText(t, 100),
    password: rules.password(t),
  });
}
export type LoginValues = z.infer<ReturnType<typeof createLoginSchema>>;

export function createForgotPasswordSchema(t: ValidationT) {
  return z.object({ email: rules.email(t) });
}
export type ForgotPasswordValues = z.infer<ReturnType<typeof createForgotPasswordSchema>>;

export function createResetPasswordSchema(t: ValidationT) {
  return z
    .object({
      password: rules.strongPassword(t),
      confirmPassword: rules.password(t),
    })
    .refine((values) => values.password === values.confirmPassword, {
      path: ["confirmPassword"],
      message: t("passwordMismatch"),
    });
}
export type ResetPasswordValues = z.infer<ReturnType<typeof createResetPasswordSchema>>;

export function createChangePasswordSchema(t: ValidationT) {
  return z
    .object({
      currentPassword: rules.password(t),
      newPassword: rules.strongPassword(t),
      confirmPassword: rules.password(t),
    })
    .refine((values) => values.newPassword === values.confirmPassword, {
      path: ["confirmPassword"],
      message: t("passwordMismatch"),
    });
}
export type ChangePasswordValues = z.infer<ReturnType<typeof createChangePasswordSchema>>;

/** Sign-up: the basics only, a company adds the rest at verification. Lengths follow the backend. */
export function createSignupSchema(t: ValidationT) {
  return z
    .object({
      accountType: z.enum(["BUSINESS_OWNER", "INDIVIDUAL"]),
      fullName: rules.requiredText(t, 120),
      phone: rules.phoneVn(t),
      email: rules.email(t).pipe(z.string().max(200, t("maxLength", { max: 200 }))),
      companyName: rules.optionalText(t, 200),
      companyType: z.union([z.literal(""), z.enum(ORG_TYPES)]),
      inviteCode: rules.optionalText(t, 20),
      termsAccepted: z.boolean().refine(Boolean, t("acceptTerms")),
    })
    .superRefine((values, ctx) => {
      if (values.accountType !== "BUSINESS_OWNER") return;
      if (!values.companyName) ctx.addIssue({ code: "custom", path: ["companyName"], message: t("required") });
      if (!values.companyType) ctx.addIssue({ code: "custom", path: ["companyType"], message: t("requiredSelect") });
    });
}
export type SignupInput = z.infer<ReturnType<typeof createSignupSchema>>;
