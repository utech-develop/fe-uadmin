"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { PAGE_SIZE_OPTIONS } from "@/shared/hooks/use-list-url-state";
import { Button } from "@/shared/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

type Props = {
  page: number;
  size: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
};

export function DataTablePagination({ page, size, total, totalPages, onPageChange, onSizeChange }: Props) {
  const t = useTranslations("table");
  const from = (page - 1) * size + 1;
  const to = Math.min(page * size, total);

  return (
    <nav aria-label={t("pagination")} className="flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-muted-foreground">{t("range", { from, to, total })}</p>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground" id="page-size-label">
          {t("pageSize")}
        </span>
        <Select value={String(size)} onValueChange={(value) => onSizeChange(Number(value))}>
          <SelectTrigger size="sm" className="w-20" aria-labelledby="page-size-label">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZE_OPTIONS.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label={t("previous")}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        <span className="min-w-16 text-center text-sm" aria-current="page">
          {t("pageOf", { page, totalPages: Math.max(totalPages, 1) })}
        </span>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label={t("next")}
        >
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
