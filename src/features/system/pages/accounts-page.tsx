"use client";

import { useTranslations } from "next-intl";

import type { AdminAccount } from "@/shared/api/contract";
import { paginate } from "@/shared/api/paginate";
import { Can } from "@/shared/auth";
import { SampleDataNotice } from "@/shared/data/sample-data-notice";
import { isMissingEndpoint } from "@/shared/data/system";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Badge, type BadgeVariant } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { PageHeader } from "@/shared/ui/page-header";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { Toolbar } from "@/shared/ui/toolbar";
import { formatDateTime, maskPhone, matchesText } from "@/shared/utils/format";

import { useAccountsQuery } from "../api/queries";
import { AddAccountDialog } from "../components/account-dialog";
import { NotConnected } from "../components/not-connected";
import { ACCOUNT_FILTER_DEFAULTS, ACCOUNT_SORT_FIELDS, ACCOUNT_VIEWS, inAccountView } from "../types/system";

const TYPE_BADGES: Record<string, BadgeVariant> = { ADMIN: "info", ORG: "default" };

function AccountTable() {
  const t = useTranslations("system.accounts");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const errorMessage = useApiErrorMessage();
  const typeLabel = useEnumLabel("systemAccountType");
  const roleLabel = useEnumLabel("employeeRole");
  const query = useAccountsQuery();
  const { params, setPage, setSize, setSort, setFilters, resetFilters } = useListUrlState({
    filterDefaults: ACCOUNT_FILTER_DEFAULTS,
    sortableFields: ACCOUNT_SORT_FIELDS,
  });
  const { keyword, view } = params.filters ?? ACCOUNT_FILTER_DEFAULTS;
  const search = useKeywordFilter(keyword, (value) => setFilters({ keyword: value }));
  if (isMissingEndpoint(query.error)) return <NotConnected />;

  const all = query.data ?? [];
  const { field, direction } = params.sort ?? { field: "fullName", direction: "asc" };
  const found = all
    .filter((item) => inAccountView(item, view))
    .filter((item) => matchesText(keyword, item.fullName, item.phone, item.companyName))
    .sort((a, b) => {
      const order =
        field === "lastLoginAt"
          ? (a.lastLoginAt ?? "").localeCompare(b.lastLoginAt ?? "")
          : a.fullName.localeCompare(b.fullName, "vi");
      return direction === "asc" ? order : -order;
    });

  const columns: DataTableColumn<AdminAccount>[] = [
    {
      id: "fullName",
      header: t("name"),
      sortField: "fullName",
      cell: (item) => (
        <div className="flex min-w-52 items-center gap-3">
          <InitialsAvatar name={item.fullName} />
          <div className="min-w-0">
            <TextLink href={`/admin/accounts/${item.id}`}>{item.fullName}</TextLink>
            <p className="text-[13px] text-muted-foreground tabular-nums">{maskPhone(item.phone)}</p>
          </div>
        </div>
      ),
    },
    {
      id: "type",
      header: t("type"),
      cell: (item) => (
        <div className="min-w-44">
          <Badge variant={TYPE_BADGES[item.accountType] ?? "neutral"}>{typeLabel(item.accountType)}</Badge>
          {item.companyName ? (
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              {[item.companyName, roleLabel(item.orgRole)].filter(Boolean).join(" · ")}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      id: "events",
      header: t("events"),
      className: "whitespace-nowrap tabular-nums",
      cell: (item) =>
        item.events ?? (
          <span className="text-muted-foreground">{item.accountType === "ORG" ? t("byOrganization") : "—"}</span>
        ),
    },
    {
      id: "lastLoginAt",
      header: t("lastLogin"),
      sortField: "lastLoginAt",
      className: "whitespace-nowrap tabular-nums",
      cell: (item) =>
        item.lastLoginAt ? (
          formatDateTime(item.lastLoginAt)
        ) : (
          <span className="text-muted-foreground">{t("never")}</span>
        ),
    },
    { id: "status", header: t("status"), cell: (item) => <StatusBadge name="accountStatus" value={item.status} /> },
  ];
  const hasFilter = Boolean(keyword || view);

  return (
    <>
      <Toolbar className="justify-between">
        <SegmentedControl
          label={t("filterLabel")}
          value={view}
          onValueChange={(value) => setFilters({ view: value })}
          options={[
            { value: "", label: tCommon("all"), count: query.data?.length },
            ...ACCOUNT_VIEWS.map((value) => ({
              value: value as string,
              label: t(`view_${value}`),
              count: query.data?.filter((item) => inAccountView(item, value)).length,
            })),
          ]}
        />
        <SearchInput
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          value={search.value}
          onChange={search.onChange}
          className="sm:max-w-80"
        />
      </Toolbar>
      <DataTable
        caption={tPages("accounts.title")}
        columns={columns}
        data={query.data ? paginate(found, params.page, params.size) : undefined}
        getRowId={(item) => String(item.id)}
        rowHref={(item) => `/admin/accounts/${item.id}`}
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
  );
}

/** Everyone who can sign in, of every type (SYS-4.3-03). */
export function AccountsPage() {
  const tPages = useTranslations("pages");
  const { error } = useAccountsQuery();
  return (
    <>
      <PageHeader
        title={tPages("accounts.title")}
        description={tPages("accounts.description")}
        actions={
          isMissingEndpoint(error) ? undefined : (
            <Can permission="system.account:manage">
              <AddAccountDialog />
            </Can>
          )
        }
      />
      <SampleDataNotice path="admin/accounts" />
      <AccountTable />
    </>
  );
}
