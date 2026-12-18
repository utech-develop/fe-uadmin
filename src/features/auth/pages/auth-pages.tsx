import { getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";

import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody } from "@/shared/ui/panel";

import { ChangePasswordForm } from "../components/change-password-form";
import { ForgotPasswordForm } from "../components/forgot-password-form";
import { DemoLoginForm } from "../components/demo-login-form";
import { LoginForm } from "../components/login-form";
import { ResetPasswordForm } from "../components/reset-password-form";

function CardHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h1 className="text-[26px] leading-tight font-semibold">{title}</h1>
      <p className="mt-1.5 text-[13px] text-muted-foreground">{subtitle}</p>
    </div>
  );
}

export async function LoginPage({ hint }: { hint?: ReactNode }) {
  const t = await getTranslations("auth.login");
  return (
    <>
      <CardHeader title={t("title")} subtitle={t("subtitle")} />
      <Suspense>
        <LoginForm mock={Boolean(hint)} />
      </Suspense>
      {hint ? (
        <details className="rounded-md border border-input px-3 py-2.5 text-sm">
          <summary className="cursor-pointer">{t("demoAccounts")}</summary>
          <p className="my-3 text-muted-foreground">{hint}</p>
          <Suspense>
            <DemoLoginForm />
          </Suspense>
        </details>
      ) : null}
    </>
  );
}

export async function ForgotPasswordPage() {
  const t = await getTranslations("auth.forgot");
  return (
    <>
      <CardHeader title={t("title")} subtitle={t("subtitle")} />
      <ForgotPasswordForm />
    </>
  );
}

export async function ResetPasswordPage() {
  const t = await getTranslations("auth.reset");
  return (
    <>
      <CardHeader title={t("title")} subtitle={t("subtitle")} />
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </>
  );
}

export async function ChangePasswordPage() {
  const t = await getTranslations("auth.changePassword");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <Panel>
        <PanelBody>
          <ChangePasswordForm />
        </PanelBody>
      </Panel>
    </>
  );
}
