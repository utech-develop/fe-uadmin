"use client";

import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { MouseEvent, ReactNode } from "react";

import type { Page, SortState } from "@/shared/api/types";
import { useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { EmptyState, ErrorState } from "@/shared/ui/feedback/states";
import { Skeleton } from "@/shared/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { cn } from "@/shared/utils/cn";

import { DataTablePagination } from "./data-table-pagination";

export type DataTableColumn<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Backend field to sort by. Omit for unsortable columns. */
  sortField?: string;
  className?: string;
};

type Props<T> = {
  columns: DataTableColumn<T>[];
  data: Page<T> | undefined;
  getRowId: (row: T) => string;
  sort?: SortState;
  /** Needed when a column has `sortField`. */
  onSortChange?: (sort: SortState | undefined) => void;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
  isLoading: boolean;
  /** True while a new page loads and old rows are still shown. */
  isFetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  caption?: string;
  /**
   * Clicking anywhere on a row opens this page. Also put a real link in the
   * main cell, so keyboard users and "open in new tab" work.
   */
  rowHref?: (row: T) => string;
};

function nextSort(current: SortState | undefined, field: string): SortState | undefined {
  if (current?.field !== field) return { field, direction: "asc" };
  if (current.direction === "asc") return { field, direction: "desc" };
  return undefined;
}

/** Server-side table: the parent owns page, size and sort (usually in the URL). */
export function DataTable<T>({
  columns,
  data,
  getRowId,
  sort,
  onSortChange,
  onPageChange,
  onSizeChange,
  isLoading,
  isFetching,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  caption,
  rowHref,
}: Props<T>) {
  const t = useTranslations("table");
  const router = useRouter();

  function openRow(event: MouseEvent, row: T) {
    const target = event.target as Element;
    // Clicks from a dialog or menu opened by the row also bubble here through React.
    if (!rowHref || !event.currentTarget.contains(target)) return;
    if (target.closest("a, button, input, select, textarea, label") || window.getSelection()?.toString()) return;
    router.push(rowHref(row));
  }

  if (error && !data) {
    return <ErrorState title={t("loadError")} description={error} retryLabel={t("retry")} onRetry={onRetry} />;
  }

  const rows = data?.items ?? [];

  return (
    <div className="space-y-4">
      <div
        className={cn("overflow-hidden rounded-lg border bg-card transition-opacity", isFetching && "opacity-60")}
        aria-busy={isLoading || isFetching}
      >
        <Table>
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <TableHeader>
            <TableRow>
              {columns.map((column) => {
                const active = sort?.field === column.sortField;
                const ariaSort = active ? (sort?.direction === "asc" ? "ascending" : "descending") : "none";
                return (
                  <TableHead
                    key={column.id}
                    className={column.className}
                    aria-sort={column.sortField ? ariaSort : undefined}
                  >
                    {column.sortField ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="-mx-2 h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                        onClick={() => onSortChange?.(nextSort(sort, column.sortField!))}
                      >
                        {column.header}
                        {active ? (
                          sort?.direction === "asc" ? (
                            <ArrowUpIcon aria-hidden="true" />
                          ) : (
                            <ArrowDownIcon aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDownIcon aria-hidden="true" className="opacity-50" />
                        )}
                      </Button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 5 }, (_, index) => (
                  <TableRow key={`skeleton-${index}`}>
                    {columns.map((column) => (
                      <TableCell key={column.id}>
                        <Skeleton className="h-5 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : rows.map((row) => (
                  <TableRow
                    key={getRowId(row)}
                    onClick={rowHref ? (event) => openRow(event, row) : undefined}
                    className={cn(rowHref && "cursor-pointer")}
                  >
                    {columns.map((column) => (
                      <TableCell key={column.id} className={column.className}>
                        {column.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
          </TableBody>
        </Table>
        {!isLoading && rows.length === 0 ? (
          <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
        ) : null}
      </div>
      {data && data.total > 0 ? (
        <DataTablePagination
          page={data.page}
          size={data.size}
          total={data.total}
          totalPages={data.totalPages}
          onPageChange={onPageChange}
          onSizeChange={onSizeChange}
        />
      ) : null}
    </div>
  );
}
