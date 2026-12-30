"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { useNow } from "@/shared/hooks/use-now";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { OptionCards } from "@/shared/ui/option-card";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { FieldGroup } from "@/shared/ui/field";
import { CheckboxField, SelectField, TextField } from "@/shared/ui/form/form-fields";
import { maskEmail, maskPhone } from "@/shared/utils/format";

import { finishSignupAction, startSignupAction, type SignupChannel } from "../api/signup-actions";
import { createSignupSchema, ORG_TYPES, type SignupInput } from "../types/schemas";
import { keepPhone, readPhone } from "./kept-phone";

const OTP_TOAST_ID = "signup-development-otp";

type Challenge = { signupId: number; phone: string; email: string; channel: SignupChannel; expiresAt: number };

const ERRORS = { INVALID: "invalid", DUPLICATE: "duplicate", FAILED: "failed" } as const;

/** Sign-up: basics, then the code sent by email or SMS. A company is verified later, inside the app. */
export function SignupForm() {
  const t = useTranslations("auth.signup");
  const tv = useTranslations("validation");
  const tType = useTranslations("enums.orgType");
  const router = useRouter();
  const now = useNow(1000);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const schema = useMemo(() => createSignupSchema(tv), [tv]);
  const form = useForm<SignupInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      accountType: "BUSINESS_OWNER",
      fullName: "",
      phone: readPhone(),
      email: "",
      companyName: "",
      companyType: "",
      inviteCode: "",
      termsAccepted: false,
    },
  });
  const accountType = useWatch({ control: form.control, name: "accountType" });
  const codeForm = useForm<{ code: string }>({
    resolver: zodResolver(z.object({ code: z.string().regex(/^\d{6}$/, t("sixDigits")) })),
    defaultValues: { code: "" },
  });
  const remaining = challenge ? Math.max(0, Math.ceil((challenge.expiresAt - now) / 1000)) : 0;

  /** Runs one step; a lost connection to this app rejects instead of answering. */
  const run = (step: () => Promise<void>) =>
    startTransition(async () => {
      setError(null);
      try {
        await step();
      } catch {
        setError(t("failed"));
      }
    });

  const send = (values: SignupInput) =>
    run(async () => {
      const result = await startSignupAction(values);
      if (!result.ok) {
        setError(result.message ?? t(ERRORS[result.code]));
        return;
      }
      codeForm.reset();
      setChallenge({
        signupId: result.signupId,
        phone: values.phone,
        email: values.email,
        channel: result.channel,
        expiresAt: Date.now() + result.expiresInSeconds * 1000,
      });
      if (result.developmentCode)
        toast.success(t("demoCode", { code: result.developmentCode }), { id: OTP_TOAST_ID, duration: 30_000 });
      else toast.dismiss(OTP_TOAST_ID);
    });

  const confirm = ({ code }: { code: string }) =>
    run(async () => {
      if (!challenge) return;
      const result = await finishSignupAction(challenge.signupId, code);
      if (!result.ok) {
        setError(result.message ?? t(ERRORS[result.code]));
        return;
      }
      toast.dismiss(OTP_TOAST_ID);
      toast.success(t("created"));
      keepPhone(challenge.phone);
      router.push("/login");
    });

  // Next to the button that caused it: the top of the form may be scrolled out of view.
  const errorMessage = error ? (
    <Callout role="alert" tone="destructive">
      {error}
    </Callout>
  ) : null;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[13px] font-semibold text-muted-foreground">{challenge ? t("stepCode") : t("stepInfo")}</p>
      {challenge ? (
        <form onSubmit={codeForm.handleSubmit(confirm)} noValidate>
          <FieldGroup>
            <p role="status" className="text-sm text-foreground-soft">
              {t("sentTo", {
                channel: challenge.channel,
                phone: maskPhone(challenge.phone),
                email: maskEmail(challenge.email),
              })}
            </p>
            <TextField
              autoFocus
              control={codeForm.control}
              name="code"
              label={t("code")}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
            />
            <p className="text-sm text-muted-foreground">
              {remaining ? t("validFor", { seconds: remaining }) : t("codeExpired")}
            </p>
            {errorMessage}
            <Button type="submit" size="lg" disabled={pending || remaining === 0}>
              {pending ? t("creating") : t("confirm")}
            </Button>
            <div className="flex flex-wrap justify-between gap-2">
              <Button
                variant="ghost"
                disabled={pending}
                onClick={() => {
                  toast.dismiss(OTP_TOAST_ID);
                  setError(null);
                  setChallenge(null);
                }}
              >
                {t("editInfo")}
              </Button>
              <Button variant="outline" disabled={pending} onClick={form.handleSubmit(send)}>
                {t("resend")}
              </Button>
            </div>
          </FieldGroup>
        </form>
      ) : (
        <form onSubmit={form.handleSubmit(send)} noValidate>
          {/* The margin keeps a focused field clear of the pinned button below. */}
          <FieldGroup className="shell:[&_:is(input,button)]:scroll-mb-28">
            <Controller
              control={form.control}
              name="accountType"
              render={({ field }) => (
                <OptionCards
                  className="@min-[19rem]/field-group:grid-cols-2"
                  label={t("kind")}
                  options={[
                    { value: "BUSINESS_OWNER", title: t("org") },
                    { value: "INDIVIDUAL", title: t("individual") },
                  ]}
                  value={field.value}
                  onValueChange={(value) => {
                    setError(null);
                    field.onChange(value);
                  }}
                />
              )}
            />
            <TextField control={form.control} name="fullName" label={t("fullName")} autoComplete="name" required />
            <TextField
              control={form.control}
              name="phone"
              label={t("phone")}
              type="tel"
              autoComplete="tel-national"
              description={t("phoneHint")}
              required
            />
            <TextField
              control={form.control}
              name="email"
              label={t("email")}
              type="email"
              autoComplete="email"
              placeholder="ten@congty.vn"
              required
            />
            {accountType === "BUSINESS_OWNER" ? (
              <>
                <TextField
                  control={form.control}
                  name="companyName"
                  label={t("companyName")}
                  autoComplete="organization"
                  placeholder={t("companyNamePlaceholder")}
                  required
                />
                <SelectField
                  control={form.control}
                  name="companyType"
                  label={t("companyType")}
                  placeholder={t("companyTypePlaceholder")}
                  options={ORG_TYPES.map((type) => ({ value: type, label: tType(type) }))}
                  description={t("laterHint")}
                  required
                />
              </>
            ) : (
              <TextField control={form.control} name="inviteCode" label={t("invite")} description={t("inviteHint")} />
            )}
            <CheckboxField control={form.control} name="termsAccepted" label={t("terms")} required />
          </FieldGroup>
          <div className="mt-4 flex flex-col gap-3 bg-background py-3 shell:sticky shell:bottom-0 shell:border-t">
            {errorMessage}
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? t("sending") : t("continue")}
            </Button>
          </div>
        </form>
      )}
      <p className="text-[13px] text-muted-foreground">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-medium text-primary underline-offset-2 hover:underline">
          {t("toLogin")}
        </Link>
      </p>
    </div>
  );
}
