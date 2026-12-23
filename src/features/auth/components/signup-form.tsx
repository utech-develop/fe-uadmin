"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { useNow } from "@/shared/hooks/use-now";
import { Link } from "@/shared/i18n/navigation";
import { OptionCards } from "@/shared/ui/option-card";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { FieldError, FieldGroup } from "@/shared/ui/field";
import { TextField } from "@/shared/ui/form/form-fields";
import { maskPhone } from "@/shared/utils/format";

import { finishSignupAction, startSignupAction } from "../api/signup-actions";
import { createSignupSchema, ORG_TYPES, type SignupInput } from "../types/schemas";
import { readSignupPhone } from "./signup-phone";
import { useLogin } from "./use-login";

type Challenge = { phone: string; expiresAt: number };
type SignupError =
  "unavailable" | "invalid" | "phoneTaken" | "badInvite" | "invalidCode" | "expired" | "tooMany" | "failed";

const ERRORS = {
  UNAVAILABLE: "unavailable",
  BAD_INVITE: "badInvite",
  INVALID: "invalid",
  PHONE_TAKEN: "phoneTaken",
  INVALID_CODE: "invalidCode",
  EXPIRED: "expired",
  TOO_MANY: "tooMany",
  FAILED: "failed",
} as const satisfies Record<string, SignupError>;

/** Sign-up: basics, then the phone code. Verification comes after, inside the app. */
export function SignupForm() {
  const t = useTranslations("auth.signup");
  const tv = useTranslations("validation");
  const tType = useTranslations("enums.orgType");
  const login = useLogin();
  const now = useNow(1000);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [error, setError] = useState<SignupError | null>(null);
  const [pending, startTransition] = useTransition();
  const schema = useMemo(() => createSignupSchema(tv), [tv]);
  const form = useForm<SignupInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      kind: "org",
      invite: "",
      fullName: "",
      phone: readSignupPhone(),
      email: "",
      companyName: "",
      companyTypes: [],
    },
  });
  const kind = useWatch({ control: form.control, name: "kind" });
  const codeForm = useForm<{ code: string }>({
    resolver: zodResolver(z.object({ code: z.string().regex(/^\d{6}$/, t("sixDigits")) })),
    defaultValues: { code: "" },
  });
  const remaining = challenge ? Math.max(0, Math.ceil((challenge.expiresAt - now) / 1000)) : 0;

  const send = (values: SignupInput) =>
    startTransition(async () => {
      setError(null);
      const result = await startSignupAction(values);
      if (!result.ok) {
        setError(ERRORS[result.code]);
        if (result.code === "PHONE_TAKEN") form.setError("phone", { message: t("phoneTaken") });
        return;
      }
      codeForm.reset();
      setChallenge({ phone: values.phone, expiresAt: Date.now() + result.expiresInSeconds * 1000 });
      if (result.developmentCode)
        toast.success(t("demoCode", { code: result.developmentCode }), { id: "signup-code", duration: 30_000 });
    });

  const confirm = ({ code }: { code: string }) =>
    startTransition(async () => {
      if (!challenge) return;
      setError(null);
      const result = await finishSignupAction(challenge.phone, code);
      if (!result.ok) {
        setError(ERRORS[result.code]);
        return;
      }
      toast.dismiss("signup-code");
      toast.success(t(kind === "sale" ? "saleCreated" : "created"));
      const failure = await login({ signupToken: result.token });
      if (failure) setError("failed");
    });

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[13px] font-semibold text-muted-foreground">{challenge ? t("stepCode") : t("stepInfo")}</p>
      {error && error !== "phoneTaken" ? (
        <Callout role="alert" tone="destructive">
          {t(error)}
        </Callout>
      ) : null}
      {challenge ? (
        <form onSubmit={codeForm.handleSubmit(confirm)} noValidate>
          <FieldGroup>
            <p role="status" className="text-sm text-foreground-soft">
              {t("sentTo", { phone: maskPhone(challenge.phone) })}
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
            <Button type="submit" size="lg" disabled={pending || remaining === 0}>
              {pending ? t("creating") : t("confirm")}
            </Button>
            <div className="flex flex-wrap justify-between gap-2">
              <Button variant="ghost" disabled={pending} onClick={() => setChallenge(null)}>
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
          <FieldGroup>
            <Controller
              control={form.control}
              name="kind"
              render={({ field }) => (
                <OptionCards
                  label={t("kind")}
                  options={[
                    { value: "org", title: t("org") },
                    { value: "sale", title: t("sale") },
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
            {kind === "org" ? (
              <>
                <TextField
                  control={form.control}
                  name="companyName"
                  label={t("companyName")}
                  autoComplete="organization"
                  placeholder={t("companyNamePlaceholder")}
                  required
                />
                <Controller
                  control={form.control}
                  name="companyTypes"
                  render={({ field, fieldState }) => (
                    <div className="flex flex-col gap-2">
                      <span id="signup-types" className="text-sm font-medium">
                        {t("companyTypes")} <span className="font-normal text-muted-foreground">{t("pickMany")}</span>
                      </span>
                      <ChipGroup label={t("companyTypes")}>
                        {ORG_TYPES.map((type) => {
                          const on = field.value.includes(type);
                          return (
                            <Chip
                              key={type}
                              selected={on}
                              onClick={() =>
                                field.onChange(
                                  on ? field.value.filter((item) => item !== type) : [...field.value, type],
                                )
                              }
                            >
                              {tType(type)}
                            </Chip>
                          );
                        })}
                      </ChipGroup>
                      <FieldError errors={[fieldState.error]} />
                    </div>
                  )}
                />
                <p className="text-[13px] text-muted-foreground">{t("laterHint")}</p>
              </>
            ) : (
              <TextField control={form.control} name="invite" label={t("invite")} description={t("inviteHint")} />
            )}
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? t("sending") : t("continue")}
            </Button>
          </FieldGroup>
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
