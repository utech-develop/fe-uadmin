"use client";

import { EllipsisVerticalIcon, UploadIcon, UserPlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import type { Employee } from "@/shared/api/contract";
import { paginate } from "@/shared/api/paginate";
import { Can } from "@/shared/auth";
import { usePermission } from "@/shared/auth/use-permission";
import {
  settingName,
  settingsOf,
  useEmployeesQuery,
  useSettingsQuery,
  useSubscriptionQuery,
} from "@/shared/data/company";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { Link } from "@/shared/i18n/navigation";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { Toolbar, ToolbarActions } from "@/shared/ui/toolbar";
import { maskPhone, matchesText } from "@/shared/utils/format";

import {
  EmployeeDialog,
  InvitationCodesDialog,
  InviteDialog,
  StaffImportDialog,
  type Invited,
} from "../components/staff-dialogs";
import { STAFF_FILTER_DEFAULTS, STAFF_SORT_FIELDS } from "../types/hr";

const GROUPS: Record<string, readonly string[]> = {
  working: ["ACTIVE"],
  invited: ["INVITED"],
  away: ["ON_LEAVE"],
  stopped: ["LOCKED", "LEFT"],
};

export function StaffPage() {
  const t = useTranslations("staff");
  const tCommon = useTranslations("common");
  const errorMessage = useApiErrorMessage();
  const roleLabel = useEnumLabel("employeeRole");
  const canManage = usePermission("staff:manage");
  const query = useEmployeesQuery();
  const settings = useSettingsQuery();
  const { data: subscription } = useSubscriptionQuery();
  const { params, setPage, setSize, setSort, setFilters, resetFilters } = useListUrlState({
    filterDefaults: STAFF_FILTER_DEFAULTS,
    sortableFields: STAFF_SORT_FIELDS,
  });
  const { keyword, status, department } = params.filters ?? STAFF_FILTER_DEFAULTS;
  const search = useKeywordFilter(keyword, (value) => setFilters({ keyword: value }));
  const [inviting, setInviting] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [invited, setInvited] = useState<Invited[]>([]);

  const all = query.data ?? [];
  const inGroup = (group: string) => all.filter((item) => GROUPS[group]?.includes(item.status));
  const { field, direction } = params.sort ?? { field: "fullName", direction: "asc" };
  const found = (GROUPS[status] ? inGroup(status) : all)
    .filter((item) => !department || String(item.departmentId) === department)
    .filter((item) => matchesText(keyword, item.fullName, item.code, item.phone, item.email))
    .sort((a, b) => {
      const order = field === "code" ? a.code.localeCompare(b.code) : a.fullName.localeCompare(b.fullName, "vi");
      return direction === "asc" ? order : -order;
    });

  const columns: DataTableColumn<Employee>[] = [
    {
      id: "fullName",
      header: t("employee"),
      sortField: "fullName",
      cell: (item) => (
        <div className="flex min-w-52 items-center gap-3">
          <InitialsAvatar name={item.fullName} />
          <div className="min-w-0">
            <TextLink href={`/hr/staff/${item.id}`}>{item.fullName}</TextLink>
            <p className="text-[13px] text-muted-foreground">
              {[item.code, maskPhone(item.phone)].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "department",
      header: t("department"),
      cell: (item) => (
        <>
          <p>{settingName(settings.data, item.departmentId) || "—"}</p>
          <p className="text-[13px] text-muted-foreground">{settingName(settings.data, item.positionId)}</p>
        </>
      ),
    },
    { id: "role", header: t("role"), className: "whitespace-nowrap", cell: (item) => roleLabel(item.accessRole) },
    { id: "status", header: t("status"), cell: (item) => <StatusBadge name="employeeStatus" value={item.status} /> },
  ];
  if (canManage) {
    columns.push({
      id: "actions",
      header: t("actions"),
      className: "text-right",
      cell: (item) =>
        item.accessRole === "OWNER" ? null : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={t("actionsFor", { name: item.fullName })}>
                <EllipsisVerticalIcon aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/hr/staff/${item.id}`}>{tCommon("viewDetail")}</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setEditing(item)}>{t("change")}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
    });
  }

  const max = subscription?.maxEmployees ?? null;
  const used = subscription?.employees ?? all.length;
  const isFull = max !== null && used >= max;
  const departments = settingsOf(settings.data, "DEPARTMENT");
  const hasFilter = Boolean(keyword || status || department);
  const inviteButton = (
    <Button disabled={isFull}>
      <UserPlusIcon aria-hidden="true" />
      {t("invite")}
    </Button>
  );

  return (
    <>
      {isFull && canManage ? (
        <Callout
          tone="warning"
          title={t("full", { used, max })}
          action={
            <Can permission="billing:read">
              <Button asChild size="sm" variant="outline">
                <Link href="/organization/billing">{t("upgrade")}</Link>
              </Button>
            </Can>
          }
        >
          {t("fullHint")}
        </Callout>
      ) : null}
      <Toolbar>
        <SegmentedControl
          label={t("status")}
          value={status}
          onValueChange={(value) => setFilters({ status: value })}
          options={[
            { value: "", label: tCommon("all"), count: all.length },
            ...Object.keys(GROUPS).map((value) => ({
              value,
              label: t(`group_${value}` as "group_working"),
              count: inGroup(value).length,
            })),
          ]}
        />
        {canManage ? (
          <ToolbarActions>
            <StaffImportDialog
              onInvited={setInvited}
              trigger={
                <Button variant="outline" disabled={isFull}>
                  <UploadIcon aria-hidden="true" />
                  {t("importAction")}
                </Button>
              }
            />
            <InviteDialog open={inviting} onOpenChange={setInviting} trigger={inviteButton} onInvited={setInvited} />
          </ToolbarActions>
        ) : null}
      </Toolbar>
      <Toolbar>
        <SearchInput
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          value={search.value}
          onChange={search.onChange}
          className="sm:max-w-80"
        />
        {departments.length ? (
          <NativeSelect
            aria-label={t("department")}
            value={department}
            onChange={(event) => setFilters({ department: event.target.value })}
            className="sm:w-56"
          >
            <NativeSelectOption value="">{t("allDepartments")}</NativeSelectOption>
            {departments.map((item) => (
              <NativeSelectOption key={item.id} value={String(item.id)}>
                {item.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        ) : null}
        {max === null ? null : (
          <p className="text-[13px] text-muted-foreground sm:ml-auto">{t("quota", { used, max })}</p>
        )}
      </Toolbar>
      <DataTable
        caption={t("title")}
        columns={columns}
        data={query.data ? paginate(found, params.page, params.size) : undefined}
        getRowId={(item) => String(item.id)}
        rowHref={(item) => `/hr/staff/${item.id}`}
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
      {editing ? <EmployeeDialog employee={editing} open onOpenChange={(open) => !open && setEditing(null)} /> : null}
      <InvitationCodesDialog people={invited} onClose={() => setInvited([])} />
    </>
  );
}
