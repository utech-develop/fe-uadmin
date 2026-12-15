"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { applyFieldErrors } from "@/shared/ui/form/apply-field-errors";
import { TextField } from "@/shared/ui/form/form-fields";

import { useChangePassword } from "../api/auth-api";
import { createChangePasswordSchema, type ChangePasswordValues } from "../types/schemas";

const FIELDS = ["currentPassword", "newPassword", "confirmPassword"] as const;

export function ChangePasswordForm() {
  const t = useTranslations("auth.changePassword");
  const tv = useTranslations("validation");
  const tf = useTranslations("form");
  const errorMessage = useApiErrorMessage();
  const mutation = useChangePassword();
  const schema = useMemo(() => createChangePasswordSchema(tv), [tv]);
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  useUnsavedChanges(form.formState.isDirty, tf("unsavedConfirm"));

  async function onSubmit(values: ChangePasswordValues) {
    try {
      await mutation.mutateAsync({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      toast.success(t("success"));
      form.reset();
    } catch (error) {
      if (!applyFieldErrors(error, form.setError, FIELDS)) toast.error(errorMessage(error));
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="max-w-md">
      <FieldGroup>
        <TextField
          control={form.control}
          name="currentPassword"
          type="password"
          label={t("currentPassword")}
          autoComplete="current-password"
          required
        />
        <TextField
          control={form.control}
          name="newPassword"
          type="password"
          label={t("newPassword")}
          autoComplete="new-password"
          description={tv("passwordStrength")}
          required
        />
        <TextField
          control={form.control}
          name="confirmPassword"
          type="password"
          label={t("confirmPassword")}
          autoComplete="new-password"
          required
        />
        <div>
          <Button type="submit" disabled={mutation.isPending}>
            {t("submit")}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
