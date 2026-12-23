"use client";

import { useTranslations } from "next-intl";

import type { AdminOrganization } from "@/shared/api/contract";
import { paginate } from "@/shared/api/paginate";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { Button } from "@/shared/ui/button";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { OrgLogo } from "@/shared/ui/org-logo";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { Toolbar } from "@/shared/ui/toolbar";
import { formatDate, maskPhone, matchesText } from "@/shared/utils/format";

import {
  ORGANIZATION_FILTER_DEFAULTS,
  ORGANIZATION_SORT_FIELDS,
  ORGANIZATION_VIEWS,
  organizationView,
  safeUrl,
} from "../types/organization";

/** Every company with its owner, size and state. `organizations` is undefined while loading. */
export function AdminOrganizationTable({
  organizations,
  error,
  onRetry,
}: {
  organizations: AdminOrganization[] | undefined;
  error: string | null;
  onRetry: () => void;
}) {
  const t = useTranslations("adminCompany");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const { params, setPage, setSize, setSort, setFilters, resetFilters } = useListUrlState({
    filterDefaults: ORGANIZATION_FILTER_DEFAULTS,
    sortableFields: ORGANIZATION_SORT_FIELDS,
  });
  const { keyword, view } = params.filters ?? ORGANIZATION_FILTER_DEFAULTS;
  const search = useKeywordFilter(keyword, (value) => setFilters({ keyword: value }));
  const { field, direction } = params.sort ?? { field: "createdAt", direction: "desc" };
  const found = (organizations ?? [])
    .filter((item) => !view || organizationView(item) === view)
    .filter((item) => matchesText(keyword, item.name, item.taxCode, item.ownerName))
    .sort((a, b) => {
      const order =
        field === "name" ? a.name.localeCompare(b.name, "vi") : (a.createdAt ?? "").localeCompare(b.createdAt ?? "");
      return direction === "asc" ? order : -order;
    });

  const columns: DataTableColumn<AdminOrganization>[] = [
    {
      id: "name",
      header: t("organization"),
      sortField: "name",
      cell: (item) => (
        <div className="flex min-w-60 items-center gap-3">
          <OrgLogo name={item.name} src={safeUrl(item.logoUrl)} size="sm" />
          <div className="min-w-0">
            <TextLink href={`/admin/organizations/${item.id}`}>{item.name}</TextLink>
            {item.taxCode ? (
              <p className="text-[13px] text-muted-foreground tabular-nums">{t("taxCode", { code: item.taxCode })}</p>
            ) : null}
          </div>
        </div>
      ),
    },
    {
      id: "owner",
      header: t("owner"),
      className: "whitespace-nowrap",
      cell: (item) =>
        item.ownerName ? (
          <>
            <p>{item.ownerName}</p>
            <p className="text-[13px] text-muted-foreground tabular-nums">{maskPhone(item.ownerPhone)}</p>
          </>
        ) : (
          "—"
        ),
    },
    { id: "members", header: t("members"), className: "text-right tabular-nums", cell: (item) => item.members },
    { id: "events", header: t("events"), className: "text-right tabular-nums", cell: (item) => item.events },
    {
      id: "createdAt",
      header: t("registered"),
      sortField: "createdAt",
      className: "whitespace-nowrap tabular-nums",
      cell: (item) => formatDate(item.createdAt) || "—",
    },
    {
      id: "status",
      header: t("status"),
      cell: (item) =>
        item.status === "LOCKED" ? (
          <StatusBadge name="accountStatus" value="LOCKED" />
        ) : (
          <StatusBadge name="verifyStatus" value={item.verifyStatus} />
        ),
    },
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
            { value: "", label: tCommon("all"), count: organizations?.length },
            ...ORGANIZATION_VIEWS.map((value) => ({
              value: value as string,
              label: t(`view_${value}`),
              count: organizations?.filter((item) => organizationView(item) === value).length,
            })),
          ]}
        />
        <SearchInput
          label={t("search")}
          placeholder={t("search")}
          value={search.value}
          onChange={search.onChange}
          className="sm:max-w-80"
        />
      </Toolbar>
      <DataTable
        caption={tPages("organizations.title")}
        columns={columns}
        data={organizations ? paginate(found, params.page, params.size) : undefined}
        getRowId={(item) => String(item.id)}
        rowHref={(item) => `/admin/organizations/${item.id}`}
        sort={params.sort}
        onSortChange={setSort}
        onPageChange={setPage}
        onSizeChange={setSize}
        isLoading={!organizations && !error}
        error={error}
        onRetry={onRetry}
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
