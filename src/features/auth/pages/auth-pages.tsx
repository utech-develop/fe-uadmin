import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { LinkTabs } from "@/shared/ui/link-tabs";

import { LoginForm } from "../components/login-form";
import { SignupForm } from "../components/signup-form";

function CardHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h1 className="text-[26px] leading-tight font-semibold">{title}</h1>
      <p className="mt-1.5 text-[13px] text-muted-foreground">{subtitle}</p>
    </div>
  );
}

async function AuthTabs() {
  const t = await getTranslations("auth.signup");
  return (
    <LinkTabs
      label={t("tabsLabel")}
      tabs={[
        { href: "/login", label: t("tabLogin") },
        { href: "/register", label: t("tabRegister") },
      ]}
    />
  );
}

export async function LoginPage() {
  const t = await getTranslations("auth.login");
  return (
    <>
      <AuthTabs />
      <CardHeader title={t("title")} subtitle={t("subtitle")} />
      <Suspense>
        <LoginForm />
      </Suspense>
    </>
  );
}

export async function RegisterPage() {
  const t = await getTranslations("auth.signup");
  return (
    <>
      <AuthTabs />
      <CardHeader title={t("title")} subtitle={t("subtitle")} />
      <SignupForm />
    </>
  );
}
