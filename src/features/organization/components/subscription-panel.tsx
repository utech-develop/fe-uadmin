"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { Plan, Subscription } from "@/shared/api/contract";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { ProgressBar } from "@/shared/ui/progress-bar";
import { daysFromToday, formatDate } from "@/shared/utils/format";

function Usage({ label, used, max }: { label: string; used: number; max: number | null }) {
  const t = useTranslations("billing");
  const text = max === null ? t("unlimited", { used }) : t("usedOf", { used, max });
  const ratio = max ? used / max : 0;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-foreground-soft">{label}</span>
        <span className="font-medium tabular-nums">{text}</span>
      </div>
      {max === null ? null : (
        <ProgressBar
          label={label}
          value={used}
          max={max}
          valueText={text}
          tone={ratio >= 1 ? "destructive" : ratio >= 0.8 ? "warning" : "primary"}
        />
      )}
    </div>
  );
}

/** Plan in force with how much of each limit is used (ORG-3.4-01). */
export function SubscriptionPanel({
  subscription,
  plan,
  actions,
}: {
  subscription: Subscription;
  plan: Plan | undefined;
  actions?: ReactNode;
}) {
  const t = useTranslations("billing");
  const { endDate } = subscription;
  const days = endDate ? daysFromToday(endDate) : null;
  return (
    <Panel>
      <PanelHeader
        title={plan ? t("planName", { name: plan.name }) : t("noPlan")}
        description={
          endDate && days !== null
            ? days < 0
              ? t("expired", { date: formatDate(endDate) })
              : t("validUntil", { date: formatDate(endDate), days })
            : undefined
        }
        actions={actions}
      />
      <PanelBody>
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          <Usage label={t("employees")} used={subscription.employees ?? 0} max={subscription.maxEmployees} />
          <Usage label={t("activeEvents")} used={subscription.activeEvents ?? 0} max={subscription.maxActiveEvents} />
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-foreground-soft">{t("perEvent")}</span>
            <span className="font-medium tabular-nums">
              {subscription.maxParticipantsPerEvent === null
                ? t("noLimit")
                : t("people", { count: subscription.maxParticipantsPerEvent })}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-foreground-soft">{t("smsLeft")}</span>
            <span className="font-medium tabular-nums">{t("messages", { count: subscription.smsBalance ?? 0 })}</span>
          </div>
        </div>
      </PanelBody>
    </Panel>
  );
}
