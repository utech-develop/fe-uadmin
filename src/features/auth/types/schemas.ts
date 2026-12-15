import { z } from "zod";

import { rules, type ValidationT } from "@/shared/utils/validation";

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
