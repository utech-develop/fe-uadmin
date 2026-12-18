"use client";

import { CheckIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import type { Company, Invoice, Payment } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { DescriptionList } from "@/shared/ui/description-list";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ReasonDialog } from "@/shared/ui/form/reason-dialog";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { LoadMore } from "@/shared/ui/load-more";
import { OrgLogo } from "@/shared/ui/org-logo";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { PhoneLink } from "@/shared/ui/phone-link";
import { StatusBadge } from "@/shared/ui/status-badge";
import { maskPhone } from "@/shared/utils/format";

import {
  useCompanyOf,
  useDocumentsQuery,
  useEmployeesOf,
  usePlansQuery,
  useSubscriptionOf,
  useVerifyCompany,
} from "../api/queries";
import { InvoiceDialog, SettleDialog } from "../components/admin-billing-dialogs";
import { InvoicesPanel, PaymentsPanel } from "../components/billing-tables";
import { DocumentsPanel } from "../components/documents-panel";
import { SubscriptionPanel } from "../components/subscription-panel";
import { latestDocument, REQUIRED_DOCUMENTS, safeUrl } from "../types/organization";

/** Approve or reject, with a warning when papers are missing. */
function ReviewPanel({ company }: { company: Company }) {
  const t = useTranslations("adminCompany");
  const kindLabel = useEnumLabel("documentKind");
  const verify = useVerifyCompany(company.id);
  const documents = useDocumentsQuery(company.id);
  const [isRejecting, setIsRejecting] = useState(false);
  const missing = documents.data
    ? REQUIRED_DOCUMENTS.filter((kind) => !latestDocument(documents.data, kind)).map((kind) => kindLabel(kind))
    : [];
  return (
    <Panel accent>
      <PanelHeader
        title={t("reviewTitle")}
        description={t("reviewHint")}
        actions={
          <>
            <ReasonDialog
              open={isRejecting}
              onOpenChange={setIsRejecting}
              trigger={
                <Button variant="outline">
                  <XIcon aria-hidden="true" />
                  {t("reject")}
                </Button>
              }
              title={t("rejectTitle", { name: company.name })}
              description={t("rejectHint")}
              label={t("rejectReason")}
              submitLabel={t("reject")}
              isPending={verify.isPending}
              onSubmit={(note) => verify.run({ approved: false, note }, t("rejected", { name: company.name }))}
            />
            <ConfirmDialog
              trigger={
                <Button>
                  <CheckIcon aria-hidden="true" />
                  {t("approve")}
                </Button>
              }
              title={t("approveTitle", { name: company.name })}
              description={t("approveHint")}
              confirmLabel={t("approve")}
              onConfirm={() => verify.run({ approved: true, note: "" }, t("approved", { name: company.name }))}
            />
          </>
        }
      />
      {missing.length ? (
        <PanelBody>
          <Callout tone="warning">{t("missing", { names: missing.join(", ") })}</Callout>
        </PanelBody>
      ) : null}
    </Panel>
  );
}

const PAGE = 5;

function EmployeesPanel({ company }: { company: number }) {
  const t = useTranslations("adminCompany");
  const roleLabel = useEnumLabel("employeeRole");
  const query = useEmployeesOf(company);
  const [limit, setLimit] = useState(PAGE);
  return (
    <Panel>
      <PanelHeader title={t("employees")} count={query.data?.length} />
      <QueryState query={query} rows={4}>
        {(employees) =>
          employees.length ? (
            <>
              <ItemList>
                {employees.slice(0, limit).map((employee) => (
                  <ItemRow
                    key={employee.id}
                    media={<InitialsAvatar name={employee.fullName} />}
                    title={employee.fullName}
                    detail={[employee.code, roleLabel(employee.accessRole), maskPhone(employee.phone)]
                      .filter(Boolean)
                      .join(" · ")}
                    trailing={<StatusBadge name="employeeStatus" value={employee.status} />}
                  />
                ))}
              </ItemList>
              {employees.length > PAGE ? (
                <LoadMore
                  shown={Math.min(limit, employees.length)}
                  total={employees.length}
                  onLoadMore={() => setLimit(limit + PAGE)}
                />
              ) : null}
            </>
          ) : (
            <EmptyState title={t("noEmployees")} />
          )
        }
      </QueryState>
    </Panel>
  );
}

function BillingPanels({ company }: { company: number }) {
  const t = useTranslations("adminCompany");
  const [settling, setSettling] = useState<Payment | null>(null);
  const [issuing, setIssuing] = useState<Invoice | null>(null);
  return (
    <>
      <PaymentsPanel
        company={company}
        action={(payment) =>
          payment.status === "PENDING" && payment.orderId !== null ? (
            <Button
              size="sm"
              variant="outline"
              aria-label={t("settleFor", { code: payment.code })}
              onClick={() => setSettling(payment)}
            >
              {t("settle")}
            </Button>
          ) : null
        }
      />
      <InvoicesPanel
        company={company}
        action={(invoice) =>
          invoice.status === "PENDING" ? (
            <Button size="sm" variant="outline" onClick={() => setIssuing(invoice)}>
              {t("issue")}
            </Button>
          ) : null
        }
      />
      {settling ? <SettleDialog company={company} payment={settling} onClose={() => setSettling(null)} /> : null}
      {issuing ? <InvoiceDialog company={company} invoice={issuing} onClose={() => setIssuing(null)} /> : null}
    </>
  );
}

function UsagePanel({ company }: { company: number }) {
  const subscription = useSubscriptionOf(company);
  const plans = usePlansQuery();
  return (
    <QueryState query={subscription} rows={3}>
      {(usage) => (
        <SubscriptionPanel subscription={usage} plan={plans.data?.find((item) => item.id === usage.planId)} />
      )}
    </QueryState>
  );
}

function CompanyBody({ company }: { company: Company }) {
  const t = useTranslations("adminCompany");
  const tPages = useTranslations("pages");
  const canReview = usePermission("system.organization:manage");
  const canBill = usePermission("system.billing:manage");
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: tPages("organizations.title"), href: "/admin/organizations" }, { label: company.name }]}
        media={<OrgLogo name={company.name} src={safeUrl(company.logoUrl)} size="sm" />}
        title={company.name}
        badges={<StatusBadge name="verifyStatus" value={company.verifyStatus} />}
        description={t("companyNumber", { id: company.id })}
      />
      {canReview && company.verifyStatus === "PENDING" ? <ReviewPanel company={company} /> : null}
      {company.verifyStatus === "REJECTED" && company.verifyNote ? (
        <Callout tone="destructive" title={t("rejectedNote")}>
          {company.verifyNote}
        </Callout>
      ) : null}
      <PageColumns
        aside={
          <>
            <Panel>
              <PanelHeader title={t("information")} />
              <PanelBody>
                <DescriptionList
                  items={[
                    { label: t("taxCodeLabel"), value: company.taxCode || "—" },
                    {
                      label: t("hotline"),
                      value: company.hotline ? <PhoneLink phone={company.hotline} name={company.name} reveal /> : "—",
                    },
                    { label: t("email"), value: <span className="break-all">{company.email || "—"}</span> },
                    { label: t("address"), value: company.address || "—" },
                  ]}
                />
                {company.description ? (
                  <p className="border-t pt-4 whitespace-pre-line text-foreground-soft">{company.description}</p>
                ) : null}
              </PanelBody>
            </Panel>
          </>
        }
      >
        <DocumentsPanel company={company.id} />
        <UsagePanel company={company.id} />
        <EmployeesPanel company={company.id} />
      </PageColumns>
      {canBill ? <BillingPanels company={company.id} /> : null}
    </>
  );
}

/** One company as an administrator sees it: review, usage, payments and invoices. */
export function AdminOrganizationPage({ id }: { id: string }) {
  const query = useCompanyOf(Number(id));
  return (
    <QueryState query={query} rows={8}>
      {(company) => <CompanyBody company={company} />}
    </QueryState>
  );
}
