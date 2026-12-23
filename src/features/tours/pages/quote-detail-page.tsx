"use client";

import { PhoneIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import type { QuoteRequest } from "@/shared/api/contract";
import { useQuotesQuery } from "@/shared/data/tours";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useNow } from "@/shared/hooks/use-now";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { DescriptionList } from "@/shared/ui/description-list";
import { EmptyState, ErrorState, LoadingState } from "@/shared/ui/feedback/states";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { formatCurrency, formatDate, formatDateTime, maskEmail, maskPhone, todayIso } from "@/shared/utils/format";

import { useQuoteGroup, useQuoteStatus } from "../api/queries";
import { ProgressSteps } from "../components/progress-steps";
import { QuoteComposer } from "../components/quote-composer";
import {
  depositOf,
  hoursSince,
  lastVersion,
  LOST_REASONS,
  OPEN_QUOTES,
  QUOTE_STEPS,
  quoteGuests,
  quoteTotal,
} from "../types/sales";

function LostDialog({
  quote,
  open,
  onOpenChange,
}: {
  quote: QuoteRequest;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("quotes");
  const status = useQuoteStatus(quote.id);
  const [reason, setReason] = useState<(typeof LOST_REASONS)[number] | null>(null);
  const [isMissing, setIsMissing] = useState(false);
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        setReason(null);
        setIsMissing(false);
        onOpenChange(next);
      }}
      title={t("lostTitle", { code: quote.code })}
      description={t("lostHint")}
      submitLabel={t("markLost")}
      isPending={status.isPending}
      onSubmit={(event) => {
        event.preventDefault();
        if (!reason) return setIsMissing(true);
        void status.run({ outcome: "LOST", reason: t(`lostReason.${reason}`) }, t("lost", { code: quote.code })).then(
          () => onOpenChange(false),
          () => undefined,
        );
      }}
    >
      <ChipGroup label={t("reason")}>
        {LOST_REASONS.map((item) => (
          <Chip key={item} selected={reason === item} onClick={() => (setReason(item), setIsMissing(false))}>
            {t(`lostReason.${item}`)}
          </Chip>
        ))}
      </ChipGroup>
      {isMissing ? (
        <p role="alert" className="mt-2 text-[13px] text-destructive">
          {t("reasonRequired")}
        </p>
      ) : null}
    </FormDialog>
  );
}

function QuoteVersions({ quote }: { quote: QuoteRequest }) {
  const t = useTranslations("quotes");
  const locale = useLocale();
  const money = (value: number | null) => (value === null ? "—" : formatCurrency(value, locale));
  return [...quote.versions].reverse().map((version, index) => {
    const total = quoteTotal(quote, version);
    return (
      <Panel key={version.no} className={index > 0 ? "opacity-80" : undefined}>
        <PanelHeader
          title={t("versionTitle", { no: version.no })}
          description={t("sentAt", { time: formatDateTime(version.sentAt) })}
          badges={index > 0 ? <span className="text-[13px] text-muted-foreground">{t("replaced")}</span> : null}
        />
        <PanelBody>
          <DescriptionList
            items={[
              {
                label: t("pricing"),
                value:
                  version.pricing === "TOTAL"
                    ? t("pricingTotal")
                    : t("perPersonDetail", {
                        adult: money(version.adultPrice),
                        child: money(version.childPrice),
                        children: quote.children,
                      }),
              },
              { label: t("total"), value: <span className="font-semibold tabular-nums">{money(total)}</span> },
              {
                label: t("deposit", { percent: version.depositPercent }),
                value: <span className="tabular-nums">{money(depositOf(total, version.depositPercent))}</span>,
              },
              { label: t("agreedDate"), value: formatDate(version.departDate) },
              { label: t("validUntil"), value: formatDate(version.validUntil) },
              ...(version.note ? [{ label: t("changes"), value: version.note }] : []),
            ]}
          />
        </PanelBody>
      </Panel>
    );
  });
}

/** One private group's request: answer with a price, follow it to the deposit and make the group. */
export function QuoteDetailPage({ id }: { id: string }) {
  const t = useTranslations("quotes");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const now = useNow();
  const errorMessage = useApiErrorMessage();
  const query = useQuotesQuery();
  const quote = query.data?.find((item) => String(item.id) === id);
  const [isEditing, setIsEditing] = useState(false);
  const [isLosing, setIsLosing] = useState(false);
  const status = useQuoteStatus(quote?.id ?? 0);
  const group = useQuoteGroup(quote?.id ?? 0);
  const breadcrumb = [{ label: tPages("quotes.title"), href: "/quotes" }];

  if (query.isPending) return <LoadingState label={tCommon("loading")} />;
  if (query.error) {
    return (
      <>
        <PageHeader title={tPages("quotes.title")} breadcrumb={breadcrumb} />
        <ErrorState
          title={errorMessage(query.error)}
          retryLabel={tCommon("refresh")}
          onRetry={() => void query.refetch()}
        />
      </>
    );
  }
  if (!quote) {
    return (
      <>
        <PageHeader title={tPages("quotes.title")} breadcrumb={breadcrumb} />
        <EmptyState
          boxed
          title={t("notFound")}
          action={
            <Button asChild variant="outline">
              <Link href="/quotes">{t("backToList")}</Link>
            </Button>
          }
        />
      </>
    );
  }

  const version = lastVersion(quote);
  const total = quoteTotal(quote, version);
  const isOpen = OPEN_QUOTES.includes(quote.status);
  const showComposer = quote.status === "NEW" || isEditing;
  // Every step up to the current status is done; a lost request keeps how far it got.
  const reached =
    quote.status === "LOST" ? (version ? 1 : 0) : QUOTE_STEPS.indexOf(quote.status as (typeof QUOTE_STEPS)[number]);
  const doneSteps = reached + 1;
  const money = (value: number) => formatCurrency(value, locale);
  const isExpired = quote.status === "QUOTED" && version !== undefined && version.validUntil < todayIso();

  const actions = (
    <>
      {quote.status === "QUOTED" && !isEditing ? (
        <>
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            {t("revise")}
          </Button>
          <Button
            disabled={status.isPending}
            onClick={() =>
              void status
                .run({ outcome: "ACCEPTED" }, t("accepted", { name: quote.contactName }))
                .catch(() => undefined)
            }
          >
            {t("markAccepted")}
          </Button>
        </>
      ) : null}
      {quote.status === "ACCEPTED" ? (
        <Button
          disabled={status.isPending}
          onClick={() =>
            void status
              .run(
                { outcome: "DEPOSITED" },
                t("deposited", { amount: money(depositOf(total, version?.depositPercent ?? 0)) }),
              )
              .catch(() => undefined)
          }
        >
          {t("markDeposited")}
        </Button>
      ) : null}
      {quote.status === "DEPOSITED" ? (
        <Button
          disabled={group.isPending}
          onClick={() =>
            void group
              .run(undefined)
              .then((result) => toast.success(t("groupMade", { code: result.eventCode ?? "" })))
              .catch(() => undefined)
          }
        >
          {t("makeGroup")}
        </Button>
      ) : null}
      {quote.status === "DONE" && quote.eventCode ? (
        <Button asChild>
          <Link href={`/events/${quote.eventCode}`}>{t("openGroup")}</Link>
        </Button>
      ) : null}
    </>
  );

  return (
    <>
      <PageHeader
        breadcrumb={breadcrumb}
        title={quote.organization ?? t("groupOf", { name: quote.contactName })}
        badges={<StatusBadge name="quoteStatus" value={quote.status} />}
        description={t("meta", {
          code: quote.code,
          time: formatDateTime(quote.createdAt),
          tour: quote.tourTitle ?? "",
        })}
        actions={
          <Button asChild variant="outline">
            <a href={`tel:${quote.contactPhone.replace(/\s+/g, "")}`}>
              <PhoneIcon aria-hidden="true" />
              {t("call", { name: quote.contactName })}
            </a>
          </Button>
        }
      />
      {quote.status === "NEW" && hoursSince(quote.createdAt, now) >= 12 ? (
        <Callout tone="warning" role="status" className="mb-4">
          {t("lateHint", { hours: hoursSince(quote.createdAt, now) })}
        </Callout>
      ) : null}
      {isExpired ? (
        <Callout tone="warning" role="status" className="mb-4">
          {t("expiredHint", { date: formatDate(version.validUntil) })}
        </Callout>
      ) : null}
      {quote.status === "LOST" ? (
        <Callout tone="tint" className="mb-4" title={t("lostAt", { time: formatDateTime(quote.lostAt) })}>
          {quote.lostReason}
        </Callout>
      ) : null}
      <PageColumns
        stickyAside
        aside={
          <Panel>
            <PanelHeader title={t("progress")} />
            <PanelBody>
              <ProgressSteps
                label={t("progress")}
                done={doneSteps}
                steps={QUOTE_STEPS.map((step) => ({
                  id: step,
                  title: t(`step.${step}`),
                  detail:
                    step === "NEW"
                      ? formatDateTime(quote.createdAt)
                      : step === "QUOTED" && version
                        ? t("versionSent", { no: version.no, time: formatDateTime(version.sentAt) })
                        : step === "ACCEPTED" && quote.acceptedAt
                          ? formatDateTime(quote.acceptedAt)
                          : step === "DEPOSITED" && quote.depositedAt
                            ? formatDateTime(quote.depositedAt)
                            : step === "DONE" && quote.eventCode
                              ? quote.eventCode
                              : undefined,
                }))}
              />
            </PanelBody>
            {isOpen || quote.status === "DONE" ? (
              <PanelFooter className="flex-col items-stretch gap-2 [&>*]:w-full">
                {actions}
                {isOpen ? (
                  <Button variant="ghost" onClick={() => setIsLosing(true)}>
                    {t("markLost")}
                  </Button>
                ) : null}
              </PanelFooter>
            ) : null}
          </Panel>
        }
      >
        <Panel>
          <PanelHeader title={t("request")} />
          <PanelBody>
            <DescriptionList
              items={[
                {
                  label: t("tour"),
                  value: quote.tourSlug ? (
                    <TextLink href={`/tours/${quote.tourSlug}`}>{quote.tourTitle}</TextLink>
                  ) : (
                    (quote.tourTitle ?? "—")
                  ),
                },
                {
                  label: t("preferredDate"),
                  value: `${formatDate(quote.preferredDate)} · ${
                    quote.flexDays ? t("flex", { count: quote.flexDays }) : t("fixedDate")
                  }`,
                },
                {
                  label: t("guests"),
                  value: t("guestLong", { adults: quote.adults, children: quote.children, total: quoteGuests(quote) }),
                },
                ...(quote.pickup ? [{ label: t("pickup"), value: quote.pickup }] : []),
                {
                  label: t("budget"),
                  value: quote.budgetPerPerson
                    ? t("budgetValue", {
                        amount: money(quote.budgetPerPerson),
                        total: money(quote.budgetPerPerson * quoteGuests(quote)),
                      })
                    : "—",
                },
                {
                  label: t("contact"),
                  value: [
                    quote.contactName,
                    maskPhone(quote.contactPhone),
                    quote.contactEmail ? maskEmail(quote.contactEmail) : null,
                  ]
                    .filter(Boolean)
                    .join(" · "),
                },
                ...(quote.organization
                  ? [
                      {
                        label: t("organization"),
                        value: quote.needsVat ? t("needsVat", { name: quote.organization }) : quote.organization,
                      },
                    ]
                  : []),
                ...(quote.note ? [{ label: t("note"), value: quote.note }] : []),
              ]}
            />
          </PanelBody>
        </Panel>
        {showComposer ? (
          <QuoteComposer quote={quote} onDone={quote.status === "NEW" ? undefined : () => setIsEditing(false)} />
        ) : null}
        <QuoteVersions quote={quote} />
      </PageColumns>
      <LostDialog quote={quote} open={isLosing} onOpenChange={setIsLosing} />
    </>
  );
}
