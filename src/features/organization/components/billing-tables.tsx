"use client";

import { DownloadIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import type { Invoice, Payment } from "@/shared/api/contract";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useNow } from "@/shared/hooks/use-now";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { LoadMore } from "@/shared/ui/load-more";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { formatCurrency, formatDateTime } from "@/shared/utils/format";

import { useInvoicesQuery, usePaymentsQuery } from "../api/queries";
import { safeUrl, type CompanyRef } from "../types/organization";

const PAGE = 10;
/** Unpaid orders expire in the future, so they come before everything already paid. */
const newestPayment = (a: Payment, b: Payment) =>
  (b.paidAt ?? b.expiresAt ?? "").localeCompare(a.paidAt ?? a.expiresAt ?? "") || b.id - a.id;

/** Payments of a company, newest first. `action` adds a button to each row (administrators). */
export function PaymentsPanel({ company, action }: { company: CompanyRef; action?: (payment: Payment) => ReactNode }) {
  const t = useTranslations("billing");
  const locale = useLocale();
  const now = useNow();
  const kindLabel = useEnumLabel("paymentKind");
  const methodLabel = useEnumLabel("paymentMethod");
  const query = usePaymentsQuery(company);
  const [limit, setLimit] = useState(PAGE);
  /** The backend leaves an unpaid order pending after its link has expired. */
  const statusOf = ({ status, expiresAt }: Payment) =>
    status === "PENDING" && expiresAt !== null && Date.parse(expiresAt) < now ? "EXPIRED" : status;
  return (
    <Panel>
      <PanelHeader title={t("payments")} count={query.data?.length} />
      <QueryState query={query} rows={3}>
        {(payments) =>
          payments.length ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("orderCode")}</TableHead>
                    <TableHead>{t("content")}</TableHead>
                    <TableHead>{t("method")}</TableHead>
                    <TableHead className="text-right">{t("amount")}</TableHead>
                    <TableHead>{t("time")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                    {action ? (
                      <TableHead>
                        <span className="sr-only">{t("actions")}</span>
                      </TableHead>
                    ) : null}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...payments]
                    .sort(newestPayment)
                    .slice(0, limit)
                    .map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="font-medium">{payment.code}</TableCell>
                        <TableCell>{kindLabel(payment.kind)}</TableCell>
                        <TableCell>{payment.method ? methodLabel(payment.method) : "—"}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(payment.amount ?? 0, locale)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap tabular-nums">
                          {payment.paidAt
                            ? formatDateTime(payment.paidAt)
                            : payment.expiresAt
                              ? t("payBefore", { time: formatDateTime(payment.expiresAt) })
                              : "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge name="paymentStatus" value={statusOf(payment)} />
                        </TableCell>
                        {action ? <TableCell className="text-right">{action(payment)}</TableCell> : null}
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
              {payments.length > PAGE ? (
                <LoadMore
                  shown={Math.min(limit, payments.length)}
                  total={payments.length}
                  onLoadMore={() => setLimit(limit + PAGE)}
                />
              ) : null}
            </>
          ) : (
            <EmptyState title={t("noPayments")} />
          )
        }
      </QueryState>
    </Panel>
  );
}

/** VAT invoices of a company, newest first. */
export function InvoicesPanel({ company, action }: { company: CompanyRef; action?: (invoice: Invoice) => ReactNode }) {
  const t = useTranslations("billing");
  const locale = useLocale();
  const query = useInvoicesQuery(company);
  const [limit, setLimit] = useState(PAGE);
  return (
    <Panel>
      <PanelHeader title={t("invoices")} count={query.data?.length} />
      <QueryState query={query} rows={3}>
        {(invoices) =>
          invoices.length ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("invoiceNumber")}</TableHead>
                    <TableHead>{t("buyer")}</TableHead>
                    <TableHead className="text-right">{t("vat")}</TableHead>
                    <TableHead className="text-right">{t("total")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                    <TableHead>
                      <span className="sr-only">{t("actions")}</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...invoices]
                    .sort((a, b) => b.id - a.id)
                    .slice(0, limit)
                    .map((invoice) => {
                      const number = [invoice.invoiceSeries, invoice.invoiceNo].filter(Boolean).join(" · ");
                      const url = safeUrl(invoice.fileUrl);
                      return (
                        <TableRow key={invoice.id}>
                          <TableCell className="font-medium">{number || t("notIssued")}</TableCell>
                          <TableCell>
                            {invoice.buyerName ?? "—"}
                            {invoice.buyerTaxCode ? (
                              <p className="text-[13px] text-muted-foreground">
                                {t("taxCode", { code: invoice.buyerTaxCode })}
                              </p>
                            ) : null}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatCurrency(invoice.vatAmount ?? 0, locale)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatCurrency(invoice.totalAmount ?? 0, locale)}
                          </TableCell>
                          <TableCell>
                            <StatusBadge name="invoiceStatus" value={invoice.status} />
                          </TableCell>
                          <TableCell className="text-right">
                            {url ? (
                              <Button asChild size="sm" variant="outline">
                                <a
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={t("openInvoice", { number })}
                                >
                                  <DownloadIcon aria-hidden="true" />
                                  {t("openFile")}
                                </a>
                              </Button>
                            ) : (
                              action?.(invoice)
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
              {invoices.length > PAGE ? (
                <LoadMore
                  shown={Math.min(limit, invoices.length)}
                  total={invoices.length}
                  onLoadMore={() => setLimit(limit + PAGE)}
                />
              ) : null}
            </>
          ) : (
            <EmptyState title={t("noInvoices")} description={t("noInvoicesHint")} />
          )
        }
      </QueryState>
    </Panel>
  );
}
