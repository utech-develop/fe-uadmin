import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Be_Vietnam_Pro } from "next/font/google";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import { routing } from "@/shared/i18n/routing";
import { AppProviders } from "@/shared/providers/app-providers";

import "../globals.css";

// Self-hosted by next/font at build time: no request to Google from the browser.
const fontSans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#1f7a4d",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as (typeof routing.locales)[number], namespace: "metadata" });
  return {
    title: { default: t("title"), template: t("titleTemplate") },
    description: t("description"),
    // Internal tool: next.config.ts also sends X-Robots-Tag on every response.
    robots: { index: false, follow: false },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  // Reading request headers renders every page per request, which the CSP
  // nonce set in `src/proxy.ts` needs.
  await headers();

  return (
    <html lang={locale} className={`${fontSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <NextIntlClientProvider>
          <AppProviders>{children}</AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
