"use client";

import { DownloadIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import type { AuditEntry } from "@/shared/api/contract";
import { AUDIT_KINDS } from "@/shared/api/enums";
import { paginate } from "@/shared/api/paginate";
import { usePermission } from "@/shared/auth/use-permission";
import { SampleDataNotice } from "@/shared/data/sample-data-notice";
import { isMissingEndpoint } from "@/shared/data/system";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { Button } from "@/shared/ui/button";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { PageHeader } from "@/shared/ui/page-header";
import { SearchInput } from "@/shared/ui/search-input";
import { TextLink } from "@/shared/ui/text-link";
import { Toolbar } from "@/shared/ui/toolbar";
import { formatDateTime, matchesText, todayIso } from "@/shared/utils/format";
import { downloadXlsx } from "@/shared/utils/xlsx";

import { useAuditLogQuery } from "../api/queries";
import { NotConnected } from "../components/not-connected";
import { AUDIT_FILTER_DEFAULTS, AUDIT_SORT_FIELDS } from "../types/system";

/** Who did what and when, with a file of the rows that match (SYS-4.3-04). */
export function AuditLogPage() {
  const t = useTranslations("system.audit");
  const tSystem = useTranslations("system");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const errorMessage = useApiErrorMessage();
  const kindLabel = useEnumLabel("auditKind");
  const canOpenAccount = usePermission("system.account:read");
  const query = useAuditLogQuery();
  const { params, setPage, setSize, setSort, setFilters, resetFilters } = useListUrlState({
    filterDefaults: AUDIT_FILTER_DEFAULTS,
    sortableFields: AUDIT_SORT_FIELDS,
  });
  const { keyword, kind } = params.filters ?? AUDIT_FILTER_DEFAULTS;
  const search = useKeywordFilter(keyword, (value) => setFilters({ keyword: value }));

  const actorOf = (entry: AuditEntry) => entry.actorName ?? tSystem("theSystem");
  const oldestFirst = params.sort?.direction === "asc";
  const found = (query.data ?? [])
    .filter((entry) => !kind || entry.kind === kind)
    .filter((entry) => matchesText(keyword, actorOf(entry), entry.action, entry.detail))
    .sort((a, b) => (oldestFirst ? a.at.localeCompare(b.at) : b.at.localeCompare(a.at)));

  const exportRows = () =>
    downloadXlsx(`${t("fileName")}-${todayIso()}`, [
      [t("time"), t("actor"), t("kind"), t("action"), t("detail")],
      ...found.map((entry) => [
        formatDateTime(entry.at),
        actorOf(entry),
        kindLabel(entry.kind),
        entry.action,
        entry.detail,
      ]),
    ]);

  const columns: DataTableColumn<AuditEntry>[] = [
    {
      id: "at",
      header: t("time"),
      sortField: "at",
      className: "whitespace-nowrap tabular-nums",
      cell: (entry) => formatDateTime(entry.at),
    },
    {
      id: "actor",
      header: t("actor"),
      className: "whitespace-nowrap",
      cell: (entry) =>
        entry.actorId && canOpenAccount ? (
          <TextLink href={`/admin/accounts/${entry.actorId}`}>{actorOf(entry)}</TextLink>
        ) : (
          <span className={entry.actorId ? undefined : "text-muted-foreground"}>{actorOf(entry)}</span>
        ),
    },
    {
      id: "action",
      header: t("action"),
      cell: (entry) => (
        <div className="min-w-40">
          <p className="font-medium">{entry.action}</p>
          <p className="text-[13px] text-muted-foreground">{kindLabel(entry.kind)}</p>
        </div>
      ),
    },
    {
      id: "detail",
      header: t("detail"),
      cell: (entry) => <p className="min-w-60 wrap-break-word whitespace-normal">{entry.detail || "—"}</p>,
    },
  ];
  const hasFilter = Boolean(keyword || kind);

  return (
    <>
      <PageHeader
        title={tPages("auditLog.title")}
        description={tPages("auditLog.description")}
        actions={
          isMissingEndpoint(query.error) ? undefined : (
            <Button variant="outline" disabled={!found.length} onClick={exportRows}>
              <DownloadIcon aria-hidden="true" />
              {t("export")}
            </Button>
          )
        }
      />
      <SampleDataNotice path="admin/audit-log" />
      {isMissingEndpoint(query.error) ? (
        <NotConnected />
      ) : (
        <>
          <Toolbar className="justify-between">
            <ChipGroup label={t("filterLabel")}>
              {["", ...AUDIT_KINDS].map((value) => (
                <Chip key={value} selected={kind === value} onClick={() => setFilters({ kind: value })}>
                  {value ? kindLabel(value) : tCommon("all")}
                </Chip>
              ))}
            </ChipGroup>
            <SearchInput
              label={t("searchLabel")}
              placeholder={t("searchPlaceholder")}
              value={search.value}
              onChange={search.onChange}
              className="sm:max-w-80"
            />
          </Toolbar>
          <DataTable
            caption={tPages("auditLog.title")}
            columns={columns}
            data={query.data ? paginate(found, params.page, params.size) : undefined}
            getRowId={(entry) => String(entry.id)}
            sort={params.sort}
            onSortChange={setSort}
            onPageChange={setPage}
            onSizeChange={setSize}
            isLoading={query.isPending}
            error={query.error ? errorMessage(query.error) : null}
            onRetry={query.refetch}
            emptyTitle={hasFilter ? tCommon("noMatch") : t("empty")}
            emptyDescription={hasFilter ? tCommon("noMatchHint") : t("emptyHint")}
            emptyAction={
              hasFilter ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    search.clear();
                    resetFilters();
                  }}
                >
                  {tCommon("clearFilters")}
                </Button>
              ) : undefined
            }
          />
        </>
      )}
    </>
  );
}
