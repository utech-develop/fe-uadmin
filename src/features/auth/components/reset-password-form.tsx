"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { FieldGroup } from "@/shared/ui/field";
import { TextField } from "@/shared/ui/form/form-fields";

import { useResetPassword } from "../api/auth-api";
import { createResetPasswordSchema, type ResetPasswordValues } from "../types/schemas";

export function ResetPasswordForm() {
  const t = useTranslations("auth.reset");
  const tLogin = useTranslations("auth.forgot");
  const tv = useTranslations("validation");
  const errorMessage = useApiErrorMessage();
  const token = useSearchParams().get("token");
  const mutation = useResetPassword();
  const schema = useMemo(() => createResetPasswordSchema(tv), [tv]);
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  if (!token) {
    return (
      <Callout role="alert" tone="destructive">
        {t("missingToken")}
      </Callout>
    );
  }

  if (mutation.isSuccess) {
    return (
      <div className="space-y-4">
        <Callout role="status">{t("success")}</Callout>
        <Button asChild size="lg" className="w-full">
          <Link href="/login">{tLogin("backToLogin")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit((values) =>
        mutation.mutateAsync({ token, password: values.password }).catch(() => undefined),
      )}
      noValidate
    >
      <FieldGroup>
        {mutation.isError ? (
          <Callout role="alert" tone="destructive">
            {errorMessage(mutation.error)}
          </Callout>
        ) : null}
        <TextField
          control={form.control}
          name="password"
          type="password"
          label={t("password")}
          autoComplete="new-password"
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
        <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
          {t("submit")}
        </Button>
      </FieldGroup>
    </form>
  );
}
