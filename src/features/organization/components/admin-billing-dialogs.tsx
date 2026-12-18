"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { Invoice, Payment } from "@/shared/api/contract";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { DescriptionList } from "@/shared/ui/description-list";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { TextField } from "@/shared/ui/form/form-fields";
import { formatCurrency } from "@/shared/utils/format";

import { useIssueInvoice, useSettleOrder } from "../api/queries";
import {
  createInvoiceSchema,
  createSettlementSchema,
  type InvoiceInput,
  type SettlementInput,
} from "../types/organization";

/** Records that the bank transfer or card payment of an order has arrived. */
export function SettleDialog({
  company,
  payment,
  onClose,
}: {
  company: number;
  payment: Payment;
  onClose: () => void;
}) {
  const t = useTranslations("adminCompany");
  const tv = useTranslations("validation");
  const locale = useLocale();
  const settle = useSettleOrder(company);
  const schema = useMemo(() => createSettlementSchema(tv), [tv]);
  const form = useForm<SettlementInput>({ resolver: zodResolver(schema), defaultValues: { transactionId: "" } });
  const onSubmit = useFormSubmit(form, async ({ transactionId }) => {
    if (payment.orderId === null || payment.amount === null) return;
    await settle.mutate({ orderId: payment.orderId, amount: payment.amount, transactionId });
    toast.success(t("settled", { code: payment.code }));
    onClose();
  });
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("settleTitle", { code: payment.code })}
      description={t("settleHint")}
      submitLabel={t("settle")}
      isPending={settle.isPending}
      onSubmit={onSubmit}
      size="sm"
    >
      <FieldGroup>
        <DescriptionList
          items={[{ label: t("amount"), value: <strong>{formatCurrency(payment.amount ?? 0, locale)}</strong> }]}
        />
        <TextField
          control={form.control}
          name="transactionId"
          label={t("transactionId")}
          description={t("transactionIdHint")}
          maxLength={100}
          autoComplete="off"
          required
        />
      </FieldGroup>
    </FormDialog>
  );
}

/** Attaches the issued VAT invoice to a paid order. */
export function InvoiceDialog({
  company,
  invoice,
  onClose,
}: {
  company: number;
  invoice: Invoice;
  onClose: () => void;
}) {
  const t = useTranslations("adminCompany");
  const tv = useTranslations("validation");
  const locale = useLocale();
  const issue = useIssueInvoice(company);
  const schema = useMemo(() => createInvoiceSchema(tv), [tv]);
  const form = useForm<InvoiceInput>({
    resolver: zodResolver(schema),
    defaultValues: { series: "", number: "", fileUrl: "" },
  });
  const onSubmit = useFormSubmit(form, async (values) => {
    await issue.mutate({ id: invoice.id, values });
    toast.success(t("issued", { number: values.number }));
    onClose();
  });
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("issueTitle")}
      description={t("issueHint")}
      submitLabel={t("issue")}
      isPending={issue.isPending}
      onSubmit={onSubmit}
      size="sm"
    >
      <FieldGroup>
        <DescriptionList
          items={[
            { label: t("buyer"), value: invoice.buyerName ?? "—" },
            { label: t("amount"), value: <strong>{formatCurrency(invoice.totalAmount ?? 0, locale)}</strong> },
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={form.control} name="series" label={t("series")} maxLength={20} required />
          <TextField control={form.control} name="number" label={t("invoiceNumber")} maxLength={20} required />
        </div>
        <TextField
          control={form.control}
          name="fileUrl"
          label={t("invoiceFile")}
          type="url"
          placeholder="https://"
          required
        />
      </FieldGroup>
    </FormDialog>
  );
}
