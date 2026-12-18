"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { FieldGroup } from "@/shared/ui/field";
import { TextField } from "@/shared/ui/form/form-fields";
import { TextLink } from "@/shared/ui/text-link";

import { createLoginSchema, type LoginValues } from "../types/schemas";

import { useLogin } from "./use-login";

/** next-auth error codes (query `?error=` or `signIn()` result) → message key. */
function errorKey(code: string | null | undefined) {
  if (!code) return null;
  if (code === "CredentialsSignin") return "invalid" as const;
  if (code === "SessionRequired") return "sessionExpired" as const;
  return "unavailable" as const;
}

export function DemoLoginForm() {
  const t = useTranslations("auth.login");
  const tv = useTranslations("validation");
  const login = useLogin();
  const searchParams = useSearchParams();
  const [error, setError] = useState(() => errorKey(searchParams.get("error")));

  const schema = useMemo(() => createLoginSchema(tv), [tv]);
  const form = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setError(null);
    setError(errorKey(await login(values)));
  }

  return (
    <div className="flex flex-col gap-5">
      {error ? (
        <Callout role="alert" tone="destructive">
          {t(error)}
        </Callout>
      ) : null}

      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <TextField
            control={form.control}
            name="username"
            type="text"
            label={t("username")}
            autoComplete="username"
            required
          />
          <TextField
            control={form.control}
            name="password"
            type="password"
            label={t("password")}
            autoComplete="current-password"
            required
          />
          <div className="flex justify-end">
            <TextLink href="/forgot-password" className="text-sm font-medium">
              {t("forgot")}
            </TextLink>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? t("submitting") : t("submit")}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
