"use client";

import { Building2Icon, CheckCircle2Icon, KeyRoundIcon, MessageSquareWarningIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { SystemOverview } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { SampleDataNotice } from "@/shared/data/sample-data-notice";
import { isMissingEndpoint } from "@/shared/data/system";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow, ToneIcon } from "@/shared/ui/item-list";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { ProgressBar } from "@/shared/ui/progress-bar";
import { StatGroup } from "@/shared/ui/stat-group";
import { TextLink } from "@/shared/ui/text-link";
import { formatDate, formatDateTime, maskPhone, todayIso, weekdayOf } from "@/shared/utils/format";

import { useOverviewQuery } from "../api/queries";
import { AuditList } from "../components/audit-list";
import { NotConnected } from "../components/not-connected";
import { SMS_WARNING_PERCENT } from "../types/system";

const percentOf = ({ used, quota }: SystemOverview["sms"]) => (quota > 0 ? Math.round((used / quota) * 100) : 0);

function Todo({ overview }: { overview: SystemOverview }) {
  const t = useTranslations("system.overview");
  const canOpenSettings = usePermission("system.setting:manage");
  const canOpenLog = usePermission("system.audit:read");
  const smsPercent = percentOf(overview.sms);
  const rows: { id: string; media: ReactNode; title: string; detail: string; href?: string }[] = [
    ...overview.pendingOrganizations.map((item) => ({
      id: `organization-${item.id}`,
      media: (
        <ToneIcon tone="warning">
          <Building2Icon />
        </ToneIcon>
      ),
      title: t("approveOrganization", { name: item.name }),
      detail: [
        t("registeredOn", { date: formatDate(item.createdAt) }),
        item.taxCode && t("taxCode", { code: item.taxCode }),
      ]
        .filter(Boolean)
        .join(" · "),
      href: `/admin/organizations/${item.id}`,
    })),
    ...(smsPercent >= SMS_WARNING_PERCENT
      ? [
          {
            id: "sms",
            media: (
              <ToneIcon tone="warning">
                <MessageSquareWarningIcon />
              </ToneIcon>
            ),
            title: t("smsNearlyFull", { percent: smsPercent }),
            detail: t("smsUsed", overview.sms),
            href: canOpenSettings ? "/admin/settings" : undefined,
          },
        ]
      : []),
    ...overview.loginLocks.map((item) => ({
      id: `lock-${item.phone}`,
      media: (
        <ToneIcon tone="destructive">
          <KeyRoundIcon />
        </ToneIcon>
      ),
      title: t("loginLock", { phone: maskPhone(item.phone) }),
      detail: t("loginLockHint", { count: item.attempts, time: formatDateTime(item.lockedAt) }),
      href: canOpenLog ? "/admin/audit-log?kind=AUTH" : undefined,
    })),
  ];
  return (
    <Panel>
      <PanelHeader title={t("todo")} count={rows.length} />
      {rows.length ? (
        <ItemList>
          {rows.map(({ id, ...row }) => (
            <ItemRow key={id} {...row} />
          ))}
        </ItemList>
      ) : (
        <EmptyState icon={<CheckCircle2Icon strokeWidth={1.5} />} title={t("todoNone")} />
      )}
    </Panel>
  );
}

function Overview({ overview }: { overview: SystemOverview }) {
  const t = useTranslations("system.overview");
  const canOpenLog = usePermission("system.audit:read");
  const { organizations, accounts, events, sms } = overview;
  const smsPercent = percentOf(sms);
  const smsText = t("smsUsed", sms);
  return (
    <>
      <StatGroup
        stats={[
          {
            label: t("organizations"),
            value: organizations.total,
            hint: t("organizationsHint", { active: organizations.active, pending: organizations.pending }),
            href: "/admin/organizations",
          },
          {
            label: t("personal"),
            value: accounts.personal,
            hint: t("personalHint", { members: accounts.members }),
            href: "/admin/accounts?view=PERSONAL",
          },
          {
            label: t("openEvents"),
            value: events.open,
            hint: t("openEventsHint", { live: events.live, checkIns: events.checkInsToday }),
            href: "/admin/events",
          },
          {
            label: t("sms"),
            value: `${smsPercent}%`,
            hint: (
              <span className="mt-1 flex flex-col gap-1">
                <ProgressBar
                  value={sms.used}
                  max={sms.quota}
                  label={t("sms")}
                  valueText={smsText}
                  tone={smsPercent >= 100 ? "destructive" : smsPercent >= SMS_WARNING_PERCENT ? "warning" : "primary"}
                />
                {smsText}
              </span>
            ),
          },
        ]}
      />
      <PageColumns aside={<Todo overview={overview} />}>
        <Panel>
          <PanelHeader
            title={t("activity")}
            actions={canOpenLog ? <TextLink href="/admin/audit-log">{t("fullLog")}</TextLink> : undefined}
          />
          {overview.recentActivity.length ? (
            <AuditList entries={overview.recentActivity} />
          ) : (
            <EmptyState title={t("noActivity")} />
          )}
        </Panel>
      </PageColumns>
    </>
  );
}

/** `/admin`: numbers of the whole system and what waits for an administrator (SYS-4.3-01). */
export function SystemOverviewPage() {
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const query = useOverviewQuery();
  const today = todayIso();
  return (
    <>
      <PageHeader
        title={tPages("adminOverview.title")}
        description={`${tCommon(`weekday_${weekdayOf(today)}` as "weekday_0")}, ${formatDate(today)}`}
      />
      <SampleDataNotice path="admin/overview" />
      {isMissingEndpoint(query.error) ? (
        <NotConnected />
      ) : (
        <QueryState query={query} rows={6}>
          {(overview) => <Overview overview={overview} />}
        </QueryState>
      )}
    </>
  );
}
