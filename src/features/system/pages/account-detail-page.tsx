"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import type { AdminAccountDetail } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { SampleDataNotice } from "@/shared/data/sample-data-notice";
import { isMissingEndpoint } from "@/shared/data/system";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useNow } from "@/shared/hooks/use-now";
import { Link } from "@/shared/i18n/navigation";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { DescriptionList } from "@/shared/ui/description-list";
import { EventTimingBadge } from "@/shared/ui/event-timing-badge";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { LoadMore } from "@/shared/ui/load-more";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { PhoneLink } from "@/shared/ui/phone-link";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { formatDate, formatDateTime } from "@/shared/utils/format";

import { useAccountQuery } from "../api/queries";
import { AccountActions } from "../components/account-actions";
import { AuditList } from "../components/audit-list";
import { eventDates } from "../types/system";

function OwnEventsPanel({ events }: { events: AdminAccountDetail["ownEvents"] }) {
  const t = useTranslations("system.account");
  const tSystem = useTranslations("system");
  const now = useNow();
  return (
    <Panel>
      <PanelHeader title={t("events")} count={events.length} />
      {events.length ? (
        <ItemList>
          {events.map((event) => (
            <ItemRow
              key={event.id}
              title={event.name}
              detail={[event.code, eventDates(event), tSystem("peopleCount", { count: event.participants })].join(
                " · ",
              )}
              trailing={<EventTimingBadge event={event} now={now} />}
            />
          ))}
        </ItemList>
      ) : (
        <EmptyState title={t("noEvents")} description={t("noEventsHint")} />
      )}
    </Panel>
  );
}

function OrganizationPanel({ account }: { account: AdminAccountDetail }) {
  const t = useTranslations("system.account");
  const roleLabel = useEnumLabel("employeeRole");
  return (
    <Panel>
      <PanelHeader title={t("organization")} />
      <PanelBody className="gap-1">
        <p>
          {t.rich("memberOf", {
            name: account.companyName ?? "—",
            role: roleLabel(account.orgRole),
            link: (chunks) => <TextLink href={`/admin/organizations/${account.companyId}`}>{chunks}</TextLink>,
          })}
        </p>
        <p className="text-[13px] text-muted-foreground">{t("roleHint")}</p>
      </PanelBody>
    </Panel>
  );
}

/** Entries shown before "load more". */
const PAGE = 10;

function ActivityPanel({ account }: { account: AdminAccountDetail }) {
  const t = useTranslations("system.account");
  const [limit, setLimit] = useState(PAGE);
  const total = account.activity.length;
  return (
    <Panel>
      <PanelHeader title={t("activity")} count={total} />
      {total ? (
        <AuditList entries={account.activity.slice(0, limit)} accountId={account.id} />
      ) : (
        <EmptyState title={t("noActivity")} />
      )}
      {total > PAGE ? (
        <LoadMore shown={Math.min(limit, total)} total={total} onLoadMore={() => setLimit(limit + PAGE)} />
      ) : null}
    </Panel>
  );
}

function AccountBody({ account }: { account: AdminAccountDetail }) {
  const t = useTranslations("system.account");
  const tAccounts = useTranslations("system.accounts");
  const tPages = useTranslations("pages");
  const typeLabel = useEnumLabel("systemAccountType");
  const roleLabel = useEnumLabel("employeeRole");
  const canManage = usePermission("system.account:manage");
  const { isSelf } = account;
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: tPages("accounts.title"), href: "/admin/accounts" }, { label: account.fullName }]}
        media={<InitialsAvatar name={account.fullName} tone="accent" className="size-11 text-base" />}
        title={account.fullName}
        badges={
          <>
            <StatusBadge name="accountStatus" value={account.status} />
            {account.accountType === "ADMIN" ? <Badge variant="info">{typeLabel(account.accountType)}</Badge> : null}
          </>
        }
        description={
          isSelf ? t("self") : [typeLabel(account.accountType), account.companyName].filter(Boolean).join(" · ")
        }
        actions={canManage && !isSelf ? <AccountActions account={account} /> : undefined}
      />
      <SampleDataNotice path={`admin/accounts/${account.id}`} />
      {account.status === "LOCKED" ? (
        <Callout tone="destructive" title={t("isLocked")}>
          {account.lockReason ? t("reasonIs", { reason: account.lockReason }) : null}
        </Callout>
      ) : null}
      <PageColumns
        aside={
          <Panel>
            <PanelHeader title={t("information")} />
            <PanelBody>
              <DescriptionList
                items={[
                  {
                    label: t("phone"),
                    value: account.phone ? <PhoneLink phone={account.phone} name={account.fullName} reveal /> : "—",
                  },
                  { label: t("email"), value: account.email || "—" },
                  { label: t("type"), value: typeLabel(account.accountType) },
                  ...(account.orgRole ? [{ label: t("role"), value: roleLabel(account.orgRole) }] : []),
                  { label: t("createdAt"), value: formatDate(account.createdAt) || "—" },
                  { label: t("lastLogin"), value: formatDateTime(account.lastLoginAt) || tAccounts("never") },
                ]}
              />
            </PanelBody>
          </Panel>
        }
      >
        {account.accountType === "PERSONAL" ? <OwnEventsPanel events={account.ownEvents} /> : null}
        {account.companyId ? <OrganizationPanel account={account} /> : null}
        <ActivityPanel account={account} />
      </PageColumns>
    </>
  );
}

/** One account: who it is, what it did, and locking or changing its type. */
export function AccountDetailPage({ id }: { id: string }) {
  const t = useTranslations("system.account");
  const query = useAccountQuery(Number(id));
  if (isMissingEndpoint(query.error)) {
    return (
      <EmptyState
        boxed
        title={t("notFound")}
        action={
          <Button asChild variant="outline">
            <Link href="/admin/accounts">{t("backToList")}</Link>
          </Button>
        }
      />
    );
  }
  return (
    <QueryState query={query} rows={8}>
      {(account) => <AccountBody account={account} />}
    </QueryState>
  );
}
