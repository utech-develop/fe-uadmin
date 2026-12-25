"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition, type CSSProperties } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { useNow } from "@/shared/hooks/use-now";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { FieldGroup } from "@/shared/ui/field";
import { TextField } from "@/shared/ui/form/form-fields";
import { maskPhone } from "@/shared/utils/format";
import { rules } from "@/shared/utils/validation";

import { requestOtp } from "../api/request-otp";
import { keepPhone, readPhone } from "./kept-phone";
import { useLogin } from "./use-login";

const OTP_TOAST_ID = "login-development-otp";

type Challenge = { phone: string; expiresAt: number; resendAt: number };
type LoginError =
  "unknownPhone" | "invalidPhone" | "tooMany" | "sendFailed" | "invalidCode" | "sessionExpired" | "unavailable";

export function LoginForm({ mock }: { mock: boolean }) {
  const t = useTranslations("auth.login");
  const tv = useTranslations("validation");
  const login = useLogin();
  const search = useSearchParams();
  const [error, setError] = useState<LoginError | null>(() =>
    search.get("error") === "SessionRequired" ? "sessionExpired" : search.has("error") ? "unavailable" : null,
  );
  /** The backend's own words, more exact than the translated `error`. */
  const [serverMessage, setServerMessage] = useState<string>();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [sending, startSending] = useTransition();
  const now = useNow(1000);
  const phoneForm = useForm<{ phone: string }>({
    resolver: zodResolver(z.object({ phone: rules.phoneVn(tv) })),
    defaultValues: { phone: readPhone() },
  });
  const codeForm = useForm<{ code: string }>({
    resolver: zodResolver(z.object({ code: z.string().regex(/^\d{6}$/, t("sixDigits")) })),
    defaultValues: { code: "" },
  });
  const busy = sending || codeForm.formState.isSubmitting;
  const remaining = challenge ? Math.max(0, Math.ceil((challenge.expiresAt - now) / 1000)) : 0;
  const cooldown = challenge ? Math.max(0, Math.ceil((challenge.resendAt - now) / 1000)) : 0;

  useEffect(
    () => () => {
      toast.dismiss(OTP_TOAST_ID);
    },
    [],
  );

  function send(phone: string) {
    setError(null);
    setServerMessage(undefined);
    startSending(async () => {
      try {
        const result = await requestOtp(phone);
        if (result.error) {
          setError(result.error);
          setServerMessage(result.message);
          return;
        }
        const sentAt = Date.now();
        codeForm.reset();
        setChallenge({
          phone,
          expiresAt: sentAt + result.expiresInSeconds * 1000,
          resendAt: sentAt + Math.min(30, result.expiresInSeconds) * 1000,
        });
        const code = result.developmentCode;
        if (code) {
          const duration = Math.min(30000, result.expiresInSeconds * 1000);
          toast.success(t("demoCode", { code }), {
            id: OTP_TOAST_ID,
            duration,
            style: { "--toast-duration": `${duration}ms` } as CSSProperties,
          });
        } else {
          toast.dismiss(OTP_TOAST_ID);
        }
      } catch {
        setError("sendFailed");
      }
    });
  }

  async function verify({ code }: { code: string }) {
    if (!challenge || remaining === 0) return;
    setError(null);
    setServerMessage(undefined);
    const failure = await login({ phone: challenge.phone, code });
    if (failure)
      setError(
        failure === "CredentialsSignin" ? "invalidCode" : failure === "TooManyAttempts" ? "tooMany" : "unavailable",
      );
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <Callout
          role="alert"
          tone="destructive"
          action={
            error === "unknownPhone" ? (
              <Button asChild variant="outline" size="sm">
                <Link href="/register" onClick={() => keepPhone(phoneForm.getValues("phone"))}>
                  {t("registerPhone")}
                </Link>
              </Button>
            ) : undefined
          }
        >
          {serverMessage ?? t(error)}
        </Callout>
      )}
      {challenge ? (
        <form onSubmit={codeForm.handleSubmit(verify)} noValidate>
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
              {remaining ? t("validFor", { seconds: remaining }) : t("expired")}
            </p>
            <Button type="submit" size="lg" disabled={busy || remaining === 0}>
              {t(codeForm.formState.isSubmitting ? "verifying" : "verify")}
            </Button>
            <div className="flex flex-wrap justify-between gap-2">
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  toast.dismiss(OTP_TOAST_ID);
                  setChallenge(null);
                  setError(null);
                  codeForm.reset();
                }}
              >
                {t("changePhone")}
              </Button>
              <Button variant="outline" disabled={busy || cooldown > 0} onClick={() => send(challenge.phone)}>
                {sending ? t("sending") : cooldown ? t("resendAfter", { seconds: cooldown }) : t("resend")}
              </Button>
            </div>
          </FieldGroup>
        </form>
      ) : (
        <form onSubmit={phoneForm.handleSubmit(({ phone }) => send(phone))} noValidate>
          <FieldGroup>
            <TextField
              control={phoneForm.control}
              name="phone"
              label={t("phone")}
              type="tel"
              autoComplete="tel-national"
              readOnly={sending}
              description={mock ? t("demoPhone", { phone: "0900000001" }) : undefined}
              required
            />
            <Button type="submit" size="lg" disabled={sending}>
              {t(sending ? "sending" : "send")}
            </Button>
          </FieldGroup>
        </form>
      )}
    </div>
  );
}
