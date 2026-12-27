"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PhoneIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { Quotation, QuoteRequest } from "@/shared/api/contract";
import { useCompanyToursQuery, useQuotesQuery } from "@/shared/data/tours";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useNow } from "@/shared/hooks/use-now";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { DescriptionList } from "@/shared/ui/description-list";
import { EmptyState, ErrorState, LoadingState } from "@/shared/ui/feedback/states";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { NumberField } from "@/shared/ui/form/form-fields";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { formatCurrency, formatDate, formatDateTime, maskEmail, maskPhone, todayIso } from "@/shared/utils/format";

import { useQuotationsQuery, useQuoteGroup, useQuoteStatus } from "../api/queries";
import { ProgressSteps } from "../components/progress-steps";
import { QuoteComposer } from "../components/quote-composer";
import {
  createDepositSchema,
  depositOf,
  hoursSince,
  LOSABLE_QUOTES,
  LOST_REASONS,
  OPEN_QUOTES,
  QUOTE_STEPS,
  quoteGuests,
  type DepositInput,
} from "../types/sales";

/** The amount that really arrived, which may differ from the deposit asked for. Mounted while open. */
function DepositDialog({ quote, suggested, onClose }: { quote: QuoteRequest; suggested: number; onClose: () => void }) {
  const t = useTranslations("quotes");
  const tv = useTranslations("validation");
  const locale = useLocale();
  const status = useQuoteStatus(quote.id);
  const schema = useMemo(() => createDepositSchema(tv), [tv]);
  const form = useForm<DepositInput>({
    resolver: zodResolver(schema),
    defaultValues: { depositAmount: suggested || (undefined as unknown as number) },
  });
  const onSubmit = useFormSubmit(form, async ({ depositAmount }) => {
    await status.mutate({ status: "DEPOSITED", depositAmount });
    toast.success(t("deposited", { amount: formatCurrency(depositAmount, locale) }));
    onClose();
  });
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("depositTitle")}
      description={t("depositHint")}
      submitLabel={t("markDeposited")}
      isPending={status.isPending}
      onSubmit={onSubmit}
    >
      <NumberField
        control={form.control}
        name="depositAmount"
        label={t("depositAmount")}
        min={0}
        step={1_000}
        required
      />
    </FormDialog>
  );
}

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
        void status.run({ status: "LOST", reason: t(`lostReason.${reason}`) }, t("lost", { code: quote.code })).then(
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

function QuoteVersions({ quote, versions }: { quote: QuoteRequest; versions: Quotation[] }) {
  const t = useTranslations("quotes");
  const locale = useLocale();
  const money = (value: number | null) => (value === null ? "—" : formatCurrency(value, locale));
  return [...versions].reverse().map((version, index) => {
    const total = version.totalAmount;
    return (
      <Panel key={version.id} className={index > 0 ? "opacity-80" : undefined}>
        <PanelHeader
          title={t("versionTitle", { no: version.versionNo })}
          description={t("sentAt", { time: formatDateTime(version.sentAt) })}
          badges={index > 0 ? <span className="text-[13px] text-muted-foreground">{t("replaced")}</span> : null}
        />
        <PanelBody>
          <DescriptionList
            items={[
              {
                label: t("pricing"),
                value:
                  version.priceMode === "TOTAL"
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
              ...(version.adjustments ? [{ label: t("changes"), value: version.adjustments }] : []),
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
  const [isTakingDeposit, setIsTakingDeposit] = useState(false);
  const router = useRouter();
  const tours = useCompanyToursQuery();
  const quotations = useQuotationsQuery(quote?.id ?? 0, quote !== undefined && quote.status !== "NEW");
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

  const tour = tours.data?.find((item) => item.id === quote.tourId);
  const versions = quotations.data ?? [];
  const version = versions.at(-1);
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
          <Button variant="outline" disabled={!version} onClick={() => setIsEditing(true)}>
            {t("revise")}
          </Button>
          <Button
            disabled={status.isPending}
            onClick={() =>
              void status.run({ status: "ACCEPTED" }, t("accepted", { name: quote.contactName })).catch(() => undefined)
            }
          >
            {t("markAccepted")}
          </Button>
        </>
      ) : null}
      {quote.status === "ACCEPTED" ? (
        <Button disabled={quotations.isPending} onClick={() => setIsTakingDeposit(true)}>
          {t("markDeposited")}
        </Button>
      ) : null}
      {quote.status === "DEPOSITED" ? (
        <Button
          disabled={group.isPending}
          onClick={() =>
            void group
              .run(undefined)
              .then((event) => {
                toast.success(t("groupMade", { code: event.code }));
                router.push(`/events/${event.code}`);
              })
              .catch(() => undefined)
          }
        >
          {t("makeGroup")}
        </Button>
      ) : null}
      {quote.status === "DONE" ? (
        <Button asChild variant="outline">
          <Link href="/events">{t("openGroups")}</Link>
        </Button>
      ) : null}
    </>
  );

  return (
    <>
      <PageHeader
        breadcrumb={breadcrumb}
        title={quote.groupName ?? t("groupOf", { name: quote.contactName })}
        badges={<StatusBadge name="quoteStatus" value={quote.status} />}
        description={t("meta", {
          code: quote.code,
          time: formatDateTime(quote.createdAt),
          tour: tour?.title ?? "",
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
        <Callout tone="tint" className="mb-4">
          {t("lostNote")}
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
                        ? t("versionSent", { no: version.versionNo, time: formatDateTime(version.sentAt) })
                        : undefined,
                }))}
              />
            </PanelBody>
            {isOpen || quote.status === "DONE" ? (
              <PanelFooter className="flex-col items-stretch gap-2 [&>*]:w-full">
                {actions}
                {LOSABLE_QUOTES.includes(quote.status) ? (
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
                  value: tour ? <TextLink href={`/tours/${tour.slug}`}>{tour.title}</TextLink> : "—",
                },
                {
                  label: t("preferredDate"),
                  value: `${formatDate(quote.desiredDate)} · ${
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
                  value: quote.budgetPerPax
                    ? t("budgetValue", {
                        amount: money(quote.budgetPerPax),
                        total: money(quote.budgetPerPax * quoteGuests(quote)),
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
                ...(quote.groupName ? [{ label: t("organization"), value: quote.groupName }] : []),
                ...(quote.needVat ? [{ label: t("vat"), value: t("vatNeeded") }] : []),
                ...(quote.note ? [{ label: t("note"), value: quote.note }] : []),
              ]}
            />
          </PanelBody>
        </Panel>
        {showComposer ? (
          <QuoteComposer
            quote={quote}
            previous={version}
            onDone={quote.status === "NEW" ? undefined : () => setIsEditing(false)}
          />
        ) : null}
        {quotations.error ? (
          <ErrorState
            title={errorMessage(quotations.error)}
            retryLabel={tCommon("refresh")}
            onRetry={() => void quotations.refetch()}
          />
        ) : (
          <QuoteVersions quote={quote} versions={versions} />
        )}
      </PageColumns>
      <LostDialog quote={quote} open={isLosing} onOpenChange={setIsLosing} />
      {isTakingDeposit ? (
        <DepositDialog
          quote={quote}
          suggested={version ? depositOf(version.totalAmount, version.depositPercent) : 0}
          onClose={() => setIsTakingDeposit(false)}
        />
      ) : null}
    </>
  );
}
