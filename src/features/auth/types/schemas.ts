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

/** Company sign-up: the basics only, the rest comes at verification. */
export function createSignupSchema(t: ValidationT) {
  return z
    .object({
      fullName: rules.requiredText(t, 100),
      phone: rules.phoneVn(t),
      email: rules.email(t),
      kind: z.enum(["org", "sale"]),
      invite: z.string().trim(),
      companyName: z
        .string()
        .trim()
        .max(200, t("maxLength", { max: 200 })),
      companyTypes: z.array(z.enum(ORG_TYPES)),
    })
    .superRefine((v, ctx) => {
      if (v.kind === "org") {
        if (!v.companyName) ctx.addIssue({ code: "custom", path: ["companyName"], message: t("required") });
        if (!v.companyTypes.length) ctx.addIssue({ code: "custom", path: ["companyTypes"], message: t("pickOne") });
      }
    });
}
export type SignupInput = z.infer<ReturnType<typeof createSignupSchema>>;
