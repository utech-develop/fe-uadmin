"use client";

import { useTranslations } from "next-intl";

import { PageHeader } from "@/shared/ui/page-header";

import { QuoteTable } from "../components/quote-table";

export function QuoteListPage() {
  const tPages = useTranslations("pages");
  return (
    <>
      <PageHeader title={tPages("quotes.title")} description={tPages("quotes.description")} />
      <QuoteTable />
    </>
  );
}
