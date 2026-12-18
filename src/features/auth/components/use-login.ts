"use client";
import { signIn, useSession } from "next-auth/react";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { safeCallbackUrl } from "@/shared/auth";
import { useRouter } from "@/shared/i18n/navigation";
import { localizePath, splitLocale } from "@/shared/i18n/routing";

export function useLogin() {
  const locale = useLocale();
  const router = useRouter();
  const { update } = useSession();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"), localizePath("/", locale));
  return async (credentials: Record<string, string>) => {
    try {
      const result = await signIn("credentials", { ...credentials, redirect: false, callbackUrl });
      if (!result || result.error) return result?.error ?? "unavailable";
      await update();
      const target = new URL(callbackUrl, window.location.origin);
      const destination = splitLocale(target.pathname);
      router.replace(destination.pathname + target.search + target.hash, { locale: destination.locale });
      router.refresh();
      return null;
    } catch {
      return "unavailable";
    }
  };
}
