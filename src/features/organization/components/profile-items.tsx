"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { DescriptionItem } from "@/shared/ui/description-list";

import { digitsOf } from "../types/verification";

/** Keys shown by one of the three parts below. */
const KNOWN_KEYS = new Set([
  ...["taxCode", "legalName", "shortName", "foundedYear", "size", "street", "ward", "province"],
  ...["repName", "repTitle", "repPhone", "phone", "email", "hotline", "website", "facebook", "zalo", "hours"],
  ...["intro", "strengths", "bank", "accountNo", "accountName"],
  ...["invoiceSame", "invoiceName", "invoiceTax", "invoiceAddress", "invoiceEmail"],
]);

/**
 * What a company filled in to be verified, as labelled rows: its own review
 * step and the administrator's page show the same. `other` holds answers this
 * version of the form does not ask for, under the name they were saved with.
 */
export function useProfileItems(values: Record<string, unknown>) {
  const t = useTranslations("verification");
  const v = (key: string) => {
    const value = values[key];
    return typeof value === "string" && value.trim() ? value : typeof value === "number" ? String(value) : null;
  };
  const show = (value: ReactNode) => value || <span className="text-muted-foreground">—</span>;
  const join = (...parts: (string | null)[]) => parts.filter(Boolean).join(" · ") || null;
  const size = v("size");
  const legal: DescriptionItem[] = [
    { label: t("taxCode"), value: show(digitsOf(v("taxCode") ?? "")) },
    { label: t("legalName"), value: show(v("legalName")) },
    { label: t("shortName"), value: show(v("shortName")) },
    { label: t("foundedYear"), value: show(v("foundedYear")) },
    {
      label: t("size"),
      value: show(size && (t.has(`sizes.${size}` as "sizes.S") ? t(`sizes.${size}` as "sizes.S") : size)),
    },
    { label: t("address"), value: show([v("street"), v("ward"), v("province")].filter(Boolean).join(", ")) },
  ];
  const contact: DescriptionItem[] = [
    { label: t("repName"), value: show(join(v("repName"), v("repTitle"))) },
    { label: t("repPhone"), value: show(v("repPhone")) },
    { label: t("companyPhone"), value: show(v("phone")) },
    { label: t("companyEmail"), value: show(v("email")) },
    { label: t("hotline"), value: show(v("hotline")) },
    { label: t("website"), value: show(v("website")) },
    { label: t("social"), value: show(join(v("facebook"), v("zalo"))) },
    { label: t("hours"), value: show(v("hours")) },
  ];
  const about: DescriptionItem[] = [
    { label: t("intro"), value: show(v("intro")) },
    { label: t("strengths"), value: show(v("strengths")) },
    {
      label: t("bankAccount"),
      value: show(v("bank") && join(v("bank"), digitsOf(v("accountNo") ?? ""), (v("accountName") ?? "").toUpperCase())),
    },
    {
      label: t("invoice"),
      value:
        values.invoiceSame === false ? show(join(v("invoiceName"), digitsOf(v("invoiceTax") ?? ""))) : t("invoiceSame"),
    },
    { label: t("invoiceEmail"), value: show(v("invoiceEmail")) },
  ];
  const other: DescriptionItem[] = Object.keys(values)
    .filter((key) => !KNOWN_KEYS.has(key) && v(key))
    .map((key) => ({ label: key === "companyName" || key === "address" ? t(key) : key, value: v(key) }));
  return { legal, contact, about, other };
}
