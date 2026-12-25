import Image from "next/image";
import { useTranslations } from "next-intl";
import { Suspense, type ReactNode } from "react";

import { RouteProgress, type RouteStop } from "@/shared/ui/route-progress";

import { Logo } from "../logo";
import { LanguageLinks } from "./language-links";

/**
 * Picture and pitch on the left, the form on the right. The picture stays in view while a long form
 * scrolls with the page, like the app sidebar. On phones the picture sits on top and scrolls away.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  const t = useTranslations("auth.art");
  const stops: RouteStop[] = [
    { id: "1", time: "07:00", title: t("stop1"), state: "past" },
    { id: "2", time: "08:30", title: t("stop2"), state: "past" },
    { id: "3", time: "10:30", title: t("stop3"), state: "now" },
    { id: "4", time: "14:00", title: t("stop4"), state: "todo" },
    { id: "5", time: "16:30", title: t("stop5"), state: "todo" },
  ];
  return (
    <div className="grid min-h-dvh max-shell:grid-rows-[auto_1fr] shell:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="relative isolate flex min-h-65 flex-col gap-6 overflow-hidden bg-accent px-5 py-6 shell:sticky shell:top-0 shell:h-dvh shell:gap-8 shell:px-14 shell:py-12">
        <Image
          src="/images/ma-pi-leng.jpg"
          alt=""
          fill
          preload
          sizes="(min-width: 901px) 51.3vw, 100vw"
          className="-z-1 object-cover"
        />
        <Logo />
        <div className="mt-auto max-w-140 rounded-lg bg-card/85 px-4.5 py-4 shell:mt-[4vh] shell:px-6 shell:py-5.5">
          <p className="text-[22px] leading-tight font-semibold tracking-tight text-balance text-accent-foreground shell:text-[38px]">
            {t("artTitle")}
          </p>
          <p className="mt-2 text-foreground-soft shell:mt-3 shell:text-base">{t("artText")}</p>
        </div>
        <div className="mt-auto hidden max-w-135 rounded-lg bg-card/90 px-2 pt-4 pb-3.5 shell:[@media(min-height:36rem)]:block">
          <RouteProgress label={t("artRoute")} stops={stops} />
        </div>
      </div>
      <main id="main" className="relative flex flex-col items-center px-6 py-6 shell:py-8">
        <div className="self-end shell:absolute shell:top-9 shell:right-6">
          <Suspense>
            <LanguageLinks />
          </Suspense>
        </div>
        <div className="flex w-full max-w-100 flex-1 flex-col justify-center gap-5 py-6 shell:pt-0">{children}</div>
      </main>
    </div>
  );
}
