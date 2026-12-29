"use client";

import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { Can } from "@/shared/auth";
import { usePendingCompaniesQuery } from "@/shared/data/company";
import { SampleDataNotice } from "@/shared/data/sample-data-notice";
import { isMissingEndpoint, useAdminOrganizationsQuery } from "@/shared/data/system";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Input } from "@/shared/ui/input";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { OrgLogo } from "@/shared/ui/org-logo";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { SearchInput } from "@/shared/ui/search-input";
import { StatusBadge } from "@/shared/ui/status-badge";
import { matchesText } from "@/shared/utils/format";

import { AddOrganizationDialog } from "../components/admin-organization-dialogs";
import { AdminOrganizationTable } from "../components/admin-organization-table";
import { safeUrl } from "../types/organization";

/** The backend lists only companies waiting for review; any other one is opened by its number. */
function OpenByNumber() {
  const t = useTranslations("adminCompany");
  const id = useId();
  const router = useRouter();
  const [value, setValue] = useState("");
  return (
    <Panel>
      <PanelHeader title={t("openTitle")} description={t("openHint")} />
      <PanelBody>
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (/^[1-9]\d*$/.test(value)) router.push(`/admin/organizations/${value}`);
          }}
        >
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor={id} className="text-[13px] font-medium">
              {t("number")}
            </label>
            <Input
              id={id}
              inputMode="numeric"
              autoComplete="off"
              value={value}
              onChange={(event) => setValue(event.target.value.replace(/\D/g, ""))}
            />
          </div>
          <Button type="submit" variant="outline" disabled={!/^[1-9]\d*$/.test(value)}>
            {t("open")}
            <ArrowRightIcon aria-hidden="true" />
          </Button>
        </form>
      </PanelBody>
    </Panel>
  );
}

/** What the backend can show without the proposed list: companies waiting for review. */
function PendingOrganizations() {
  const t = useTranslations("adminCompany");
  const tCommon = useTranslations("common");
  const query = usePendingCompaniesQuery();
  const [keyword, setKeyword] = useState("");
  return (
    <PageColumns aside={<OpenByNumber />}>
      <Panel>
        <PanelHeader
          title={t("pending")}
          count={query.data?.length}
          actions={
            (query.data?.length ?? 0) > 5 ? (
              <SearchInput
                label={t("search")}
                placeholder={t("search")}
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                className="w-60"
              />
            ) : undefined
          }
        />
        <QueryState query={query} rows={4}>
          {(companies) => {
            const shown = companies.filter((item) => matchesText(keyword, item.name, item.taxCode, item.slug));
            return shown.length ? (
              <ItemList>
                {shown.map((company) => (
                  <ItemRow
                    key={company.id}
                    media={<OrgLogo name={company.name} src={safeUrl(company.logoUrl)} size="sm" />}
                    title={company.name}
                    detail={[company.taxCode && t("taxCode", { code: company.taxCode }), company.address]
                      .filter(Boolean)
                      .join(" · ")}
                    href={`/admin/organizations/${company.id}`}
                    trailing={<StatusBadge name="verifyStatus" value={company.verifyStatus} />}
                  />
                ))}
              </ItemList>
            ) : (
              <EmptyState
                title={keyword ? tCommon("noMatch") : t("noPending")}
                description={keyword ? undefined : t("noPendingHint")}
              />
            );
          }}
        </QueryState>
      </Panel>
    </PageColumns>
  );
}

/** Every company, with its review, lock and size (ORG-3.1-02 and SYS-4.3-02, administrator side). */
export function AdminOrganizationsPage() {
  const tPages = useTranslations("pages");
  const errorMessage = useApiErrorMessage();
  const query = useAdminOrganizationsQuery();
  const isMissing = isMissingEndpoint(query.error);
  return (
    <>
      <PageHeader
        title={tPages("organizations.title")}
        description={tPages("organizations.description")}
        actions={
          query.data ? (
            <Can permission="system.organization:manage">
              <AddOrganizationDialog />
            </Can>
          ) : undefined
        }
      />
      <SampleDataNotice path="admin/organizations" content="organizations" />
      {isMissing ? (
        <PendingOrganizations />
      ) : (
        <AdminOrganizationTable
          organizations={query.data}
          error={query.error ? errorMessage(query.error) : null}
          onRetry={() => void query.refetch()}
        />
      )}
    </>
  );
}
