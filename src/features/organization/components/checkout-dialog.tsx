"use client";

import { CircleCheckIcon, ExternalLinkIcon, Loader2Icon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import type { Checkout, Plan } from "@/shared/api/contract";
import { PAYMENT_METHODS, type BillingCycle, type PaymentMethod } from "@/shared/api/enums";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { DescriptionList } from "@/shared/ui/description-list";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { FieldTitle } from "@/shared/ui/field";
import { OptionCards } from "@/shared/ui/option-card";
import { QrCode } from "@/shared/ui/qr-code";
import { formatCurrency } from "@/shared/utils/format";

import { useOrder, usePaymentsQuery, useReloadWhenPaid } from "../api/queries";
import { safeUrl } from "../types/organization";

export type Purchase = { plan: Plan; cycle: BillingCycle } | { smsQty: number };

/** Order just placed: where to pay, and whether the money has arrived. */
function PayStep({ order }: { order: Checkout }) {
  const t = useTranslations("billing");
  const locale = useLocale();
  const payments = usePaymentsQuery("me", { watch: true });
  const status = payments.data?.find((item) => item.orderId === order.id)?.status;
  useReloadWhenPaid(status === "SUCCESS");
  const url = safeUrl(order.checkoutUrl);
  if (status === "SUCCESS") {
    return (
      <div role="status" className="flex flex-col items-center gap-2 py-6 text-center">
        <CircleCheckIcon aria-hidden="true" className="size-10 text-primary" />
        <p className="text-base font-semibold">{t("paidTitle")}</p>
        <p className="text-foreground-soft">{t("paidHint")}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <DescriptionList
        items={[
          { label: t("orderCode"), value: order.code },
          { label: t("total"), value: <strong>{formatCurrency(order.totalAmount ?? 0, locale)}</strong> },
        ]}
      />
      {url ? (
        <div className="flex flex-col items-center gap-3 rounded-md border p-4 text-center">
          <QrCode value={url} label={t("payQr")} size={176} />
          <p className="text-foreground-soft">{t("payHint")}</p>
          <Button asChild>
            <a href={url} target="_blank" rel="noopener noreferrer">
              <ExternalLinkIcon aria-hidden="true" />
              {t("openPayment")}
            </a>
          </Button>
        </div>
      ) : (
        <Callout tone="warning">{t("noPaymentLink", { code: order.code })}</Callout>
      )}
      <p role="status" className="flex items-center justify-center gap-2 text-[13px] text-muted-foreground">
        <Loader2Icon aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
        {t("waiting")}
      </p>
    </div>
  );
}

/** Chooses how to pay, places the order, then waits for the payment (ORG-3.4-01 to ORG-3.4-03). */
export function CheckoutDialog({ purchase, onClose }: { purchase: Purchase; onClose: () => void }) {
  const t = useTranslations("billing");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const methodLabel = useEnumLabel("paymentMethod");
  const order = useOrder();
  const [method, setMethod] = useState<PaymentMethod>("VIETQR");
  const [placed, setPlaced] = useState<Checkout | null>(null);
  const price = "plan" in purchase ? purchase.plan[purchase.cycle === "YEAR" ? "priceYear" : "priceMonth"] : null;
  const what =
    "plan" in purchase
      ? `${t("planName", { name: purchase.plan.name })}, ${t(`cycle_${purchase.cycle}`)}`
      : t("messages", { count: purchase.smsQty });

  async function place() {
    const item = "plan" in purchase ? { planId: purchase.plan.id, cycle: purchase.cycle } : { smsQty: purchase.smsQty };
    setPlaced(await order.run({ method, ...item }));
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{placed ? t("pay") : t("confirmOrder")}</DialogTitle>
          <DialogDescription>{what}</DialogDescription>
        </DialogHeader>
        <DialogBody>
          {placed ? (
            <PayStep order={placed} />
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <FieldTitle>{t("method")}</FieldTitle>
                <OptionCards
                  label={t("method")}
                  className="grid-cols-1"
                  options={PAYMENT_METHODS.map((value) => ({ value, title: methodLabel(value) }))}
                  value={method}
                  onValueChange={setMethod}
                />
              </div>
              {price === null ? (
                <p className="text-foreground-soft">{t("priceLater")}</p>
              ) : (
                <p className="flex items-baseline justify-between gap-3 border-t pt-4">
                  <span className="text-foreground-soft">{t("total")}</span>
                  <span className="text-xl font-semibold">{formatCurrency(price, locale)}</span>
                </p>
              )}
            </div>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {placed ? tCommon("close") : tCommon("cancel")}
          </Button>
          {placed ? null : (
            <Button disabled={order.isPending} onClick={() => void place().catch(() => undefined)}>
              {order.isPending ? <Loader2Icon aria-hidden="true" className="animate-spin" /> : null}
              {t("placeOrder")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
