"use client";

import { BellIcon, SendIcon, TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Link } from "@/shared/i18n/navigation";
import type { ShellActivity } from "@/shared/shell/types";
import { Button } from "@/shared/ui/button";
import { ToneIcon, type IconTone } from "@/shared/ui/item-list";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

const KINDS: Record<ShellActivity["kind"], { tone: IconTone; icon: ReactNode }> = {
  sent: { tone: "info", icon: <SendIcon /> },
  alert: { tone: "warning", icon: <TriangleAlertIcon /> },
};

export function ActivityPopover({ activities }: { activities: ShellActivity[] }) {
  const t = useTranslations("shell");
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative border-border text-foreground-soft"
          aria-label={t("activities")}
        >
          <BellIcon aria-hidden="true" className="size-4.5" />
          {activities.some((item) => item.kind === "alert") ? (
            <span
              aria-hidden="true"
              className="absolute top-2 right-2 size-2 rounded-full bg-destructive ring-2 ring-card"
            />
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" aria-label={t("activities")} className="w-90 max-w-[calc(100vw-2rem)] gap-0 p-0">
        <h2 className="border-b px-4 py-3 text-sm font-semibold">{t("activities")}</h2>
        {activities.length ? (
          <ul className="max-h-96 divide-y overflow-y-auto">
            {activities.map((item) => (
              <li key={item.id}>
                <Link href={item.href} className="flex gap-3 px-4 py-3 outline-offset-[-2px]! hover:bg-muted">
                  <ToneIcon tone={KINDS[item.kind].tone}>{KINDS[item.kind].icon}</ToneIcon>
                  <div className="min-w-0">
                    <p>{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.meta}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-6 text-center text-muted-foreground">{t("noActivities")}</p>
        )}
      </PopoverContent>
    </Popover>
  );
}
