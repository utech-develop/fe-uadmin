"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { safeCallbackUrl } from "@/shared/auth";
import { useRouter } from "@/shared/i18n/navigation";
import { splitLocale, localizePath } from "@/shared/i18n/routing";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { FieldGroup } from "@/shared/ui/field";
import { TextField } from "@/shared/ui/form/form-fields";
import { TextLink } from "@/shared/ui/text-link";

import { createLoginSchema, type LoginValues } from "../types/schemas";

/** next-auth error codes (query `?error=` or `signIn()` result) → message key. */
function errorKey(code: string | null | undefined) {
  if (!code) return null;
  if (code === "CredentialsSignin") return "invalid" as const;
  if (code === "SessionRequired") return "sessionExpired" as const;
  return "unavailable" as const;
}

export function LoginForm() {
  const t = useTranslations("auth.login");
  const tv = useTranslations("validation");
  const locale = useLocale();
  const router = useRouter();
  const { update } = useSession();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"), localizePath("/", locale));
  const [error, setError] = useState(() => errorKey(searchParams.get("error")));

  const schema = useMemo(() => createLoginSchema(tv), [tv]);
  const form = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setError(null);
    const result = await signIn("credentials", { ...values, redirect: false, callbackUrl });
    if (!result || result.error) {
      setError(errorKey(result?.error ?? "unavailable"));
      return;
    }
    await update();
    const target = new URL(callbackUrl, window.location.origin);
    const destination = splitLocale(target.pathname);
    router.replace(destination.pathname + target.search + target.hash, { locale: destination.locale });
    router.refresh();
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
          <TextField control={form.control} name="username" label={t("username")} autoComplete="username" required />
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
