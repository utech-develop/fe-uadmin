import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { ApiError } from "@/shared/api/api-error";

import { changePasswordAction, forgotPasswordAction, resetPasswordAction, type AuthActionResult } from "./auth-actions";

/** Turns a failed action result into the `ApiError` the forms already handle. */
function throwIfFailed(result: AuthActionResult, messages: { invalidToken: string; wrongCurrent: string }) {
  if (result.ok) return;
  switch (result.code) {
    case "UNAUTHORIZED":
      throw new ApiError({ status: 401, code: result.code, message: "Unauthorized" });
    case "INVALID_RESET_TOKEN":
      throw new ApiError({ status: 400, code: result.code, message: messages.invalidToken, hasServerMessage: true });
    case "WRONG_CURRENT_PASSWORD":
      throw new ApiError({
        status: 422,
        code: result.code,
        message: messages.wrongCurrent,
        fieldErrors: { currentPassword: messages.wrongCurrent },
      });
  }
}

function useMessages() {
  const tReset = useTranslations("auth.reset");
  const tChange = useTranslations("auth.changePassword");
  return { invalidToken: tReset("invalidToken"), wrongCurrent: tChange("wrongCurrent") };
}

export function useForgotPassword() {
  const messages = useMessages();
  return useMutation({
    mutationFn: async (email: string) => throwIfFailed(await forgotPasswordAction(email), messages),
  });
}

export function useResetPassword() {
  const messages = useMessages();
  return useMutation({
    mutationFn: async ({ token, password }: { token: string; password: string }) =>
      throwIfFailed(await resetPasswordAction(token, password), messages),
  });
}

export function useChangePassword() {
  const messages = useMessages();
  return useMutation({
    mutationFn: async ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) =>
      throwIfFailed(await changePasswordAction(currentPassword, newPassword), messages),
  });
}
