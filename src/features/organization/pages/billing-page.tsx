"use client";

import { CheckIcon, MessageSquareTextIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";

import type { Plan, Subscription } from "@/shared/api/contract";
import { BILLING_CYCLES, type BillingCycle } from "@/shared/api/enums";
import { usePermission } from "@/shared/auth/use-permission";
import { useSubscriptionQuery } from "@/shared/data/company";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Input } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { cn } from "@/shared/utils/cn";
import { daysFromToday, formatCurrency, formatDate } from "@/shared/utils/format";

import { usePlansQuery } from "../api/queries";
import { InvoicesPanel, PaymentsPanel } from "../components/billing-tables";
import { CheckoutDialog, type Purchase } from "../components/checkout-dialog";
import { SubscriptionPanel } from "../components/subscription-panel";
import { blockingLimit, EXPIRY_WARNING_DAYS } from "../types/organization";

const SMS_PACKS = [500, 1000, 2000, 5000];
const MAX_SMS = 100_000;

function PlanCard({
  plan,
  cycle,
  subscription,
  onChoose,
}: {
  plan: Plan;
  cycle: BillingCycle;
  subscription: Subscription;
  onChoose?: () => void;
}) {
  const t = useTranslations("billing");
  const locale = useLocale();
  const isCurrent = plan.id === subscription.planId;
  const blocked = blockingLimit(plan, subscription);
  const price = cycle === "YEAR" ? plan.priceYear : plan.priceMonth;
  const limit = (value: number | null, key: "upToEmployees" | "upToEvents" | "upToPeople") =>
    value === null ? t(`${key}None`) : t(key, { count: value });
  return (
    <li className={cn("flex flex-col gap-4 rounded-lg border p-4.5", isCurrent && "border-primary")}>
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold">{plan.name}</h3>
          {isCurrent ? <Badge>{t("current")}</Badge> : null}
        </div>
        <p className="mt-2 text-2xl font-semibold tabular-nums">
          {price === null ? t("contact") : formatCurrency(price, locale)}
          {price === null ? null : (
            <span className="text-sm font-normal text-muted-foreground"> / {t(`per_${cycle}`)}</span>
          )}
        </p>
      </div>
      <ul className="flex flex-1 flex-col gap-1.5 text-foreground-soft [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-primary">
        {[
          limit(plan.maxEmployees, "upToEmployees"),
          limit(plan.maxActiveEvents, "upToEvents"),
          limit(plan.maxParticipantsPerEvent, "upToPeople"),
          t("smsIncluded", { count: plan.smsPerMonth ?? 0 }),
        ].map((line) => (
          <li key={line} className="flex gap-2">
            <CheckIcon aria-hidden="true" />
            {line}
          </li>
        ))}
      </ul>
      {onChoose ? (
        <div>
          <Button
            className="w-full"
            variant={isCurrent ? "outline" : "default"}
            disabled={blocked !== null || price === null}
            onClick={onChoose}
          >
            {isCurrent ? t("renew") : t("choosePlan", { name: plan.name })}
          </Button>
          {blocked ? <p className="mt-2 text-[13px] text-muted-foreground">{t(`blocked_${blocked}`)}</p> : null}
        </div>
      ) : null}
    </li>
  );
}

function SmsPanel({ onBuy }: { onBuy: (quantity: number) => void }) {
  const t = useTranslations("billing");
  const id = useId();
  const [text, setText] = useState("1000");
  const quantity = Number(text);
  const isValid = Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_SMS;
  return (
    <Panel>
      <PanelHeader title={t("buySms")} description={t("buySmsHint")} />
      <PanelBody>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <ChipGroup label={t("smsPacks")} className="min-h-10 items-center">
            {SMS_PACKS.map((pack) => (
              <Chip key={pack} selected={quantity === pack} onClick={() => setText(String(pack))}>
                {t("messages", { count: pack })}
              </Chip>
            ))}
          </ChipGroup>
          <div className="flex items-end gap-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={id} className="text-[13px] font-medium">
                {t("smsQuantity")}
              </label>
              <Input
                id={id}
                type="number"
                min={1}
                max={MAX_SMS}
                className="w-36"
                value={text}
                onChange={(event) => setText(event.target.value)}
                aria-invalid={!isValid}
                aria-describedby={isValid ? undefined : `${id}-error`}
              />
            </div>
            <Button disabled={!isValid} onClick={() => onBuy(quantity)}>
              <MessageSquareTextIcon aria-hidden="true" />
              {t("buy")}
            </Button>
          </div>
        </div>
        {isValid ? null : (
          <p id={`${id}-error`} role="alert" className="text-[13px] text-destructive">
            {t("smsInvalid", { max: MAX_SMS })}
          </p>
        )}
      </PanelBody>
    </Panel>
  );
}

/** Plan, limits, SMS, payments and VAT invoices (ORG-3.4). */
export function BillingPage() {
  const t = useTranslations("billing");
  const tPages = useTranslations("pages");
  const canManage = usePermission("billing:manage");
  const subscription = useSubscriptionQuery();
  const plans = usePlansQuery();
  const [cycle, setCycle] = useState<BillingCycle>("YEAR");
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const endDate = subscription.data?.endDate;
  const daysLeft = endDate ? daysFromToday(endDate) : null;
  return (
    <>
      <PageHeader title={tPages("billing.title")} description={tPages("billing.description")} />
      <QueryState query={subscription} rows={5}>
        {(usage) => (
          <>
            {endDate && daysLeft !== null && daysLeft <= EXPIRY_WARNING_DAYS ? (
              <Callout
                tone={daysLeft < 0 ? "destructive" : "warning"}
                title={
                  daysLeft < 0
                    ? t("expired", { date: formatDate(endDate) })
                    : t("validUntil", { date: formatDate(endDate), days: daysLeft })
                }
              >
                {t("renewHint")}
              </Callout>
            ) : null}
            <SubscriptionPanel subscription={usage} plan={plans.data?.find((item) => item.id === usage.planId)} />
            <Panel>
              <PanelHeader
                title={t("plans")}
                description={canManage ? undefined : t("ownerOnly")}
                actions={
                  <SegmentedControl
                    label={t("cycle")}
                    value={cycle}
                    onValueChange={setCycle}
                    options={BILLING_CYCLES.map((value) => ({ value, label: t(`cycle_${value}`) }))}
                  />
                }
              />
              <QueryState query={plans} rows={4}>
                {(items) =>
                  items.length ? (
                    <ul className="grid gap-4 p-4.5 sm:grid-cols-2 columns:grid-cols-3">
                      {[...items]
                        .sort((a, b) => (a.priceMonth ?? Infinity) - (b.priceMonth ?? Infinity))
                        .map((plan) => (
                          <PlanCard
                            key={plan.id}
                            plan={plan}
                            cycle={cycle}
                            subscription={usage}
                            onChoose={canManage ? () => setPurchase({ plan, cycle }) : undefined}
                          />
                        ))}
                    </ul>
                  ) : (
                    <EmptyState title={t("noPlans")} />
                  )
                }
              </QueryState>
            </Panel>
            {canManage ? <SmsPanel onBuy={(smsQty) => setPurchase({ smsQty })} /> : null}
          </>
        )}
      </QueryState>
      <PaymentsPanel company="me" />
      <InvoicesPanel company="me" />
      {purchase ? <CheckoutDialog purchase={purchase} onClose={() => setPurchase(null)} /> : null}
    </>
  );
}
