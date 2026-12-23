"use client";

import { CheckIcon, CopyIcon, EyeIcon, EyeOffIcon, PencilIcon, SendIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import type { CompanyTourDetail } from "@/shared/api/contract";
import { Can } from "@/shared/auth";
import { siteConfig } from "@/shared/config/site";
import { isVerified, useCompanyQuery } from "@/shared/data/company";
import { useCompanyBookingsQuery, useQuotesQuery, useTourDeparturesQuery } from "@/shared/data/tours";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { CoverImage } from "@/shared/ui/cover-image";
import { DescriptionList } from "@/shared/ui/description-list";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Itinerary } from "@/shared/ui/itinerary";
import { LinkTabs } from "@/shared/ui/link-tabs";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";
import { cn } from "@/shared/utils/cn";
import { formatCurrency, formatDateTime, todayIso } from "@/shared/utils/format";

import { useSetTourVisibility, useSubmitTour, useTourDetail } from "../api/queries";
import { BookingTable } from "../components/booking-table";
import { DeparturePanel } from "../components/departure-panel";
import { QuoteTable } from "../components/quote-table";
import { sellsSeats, takesQuotes } from "../types/sales";

export type TourTab = "info" | "departures" | "bookings" | "quotes";

const isNotFound = (error: unknown) =>
  typeof error === "object" && error !== null && "status" in error && error.status === 404;

function TourNotFound() {
  const t = useTranslations("tours");
  return (
    <Panel>
      <EmptyState
        title={t("notFound")}
        description={t("notFoundHint")}
        action={
          <Button asChild variant="outline">
            <Link href="/tours">{t("backToList")}</Link>
          </Button>
        }
      />
    </Panel>
  );
}

const services = (detail: CompanyTourDetail, kind: string) =>
  detail.inclusions.flatMap((item) => (item.kind === kind && item.content ? [item.content] : []));

/** What the portal needs before a tour can be sent for review. */
function publishChecks(detail: CompanyTourDetail) {
  const days = detail.itinerary;
  return [
    { id: "title", ok: detail.tour.title.trim().length >= 10 },
    { id: "destination", ok: detail.destinations.length > 0 && Boolean(detail.tour.categoryName) },
    { id: "origin", ok: Boolean(detail.tour.departFrom?.trim()) },
    ...(detail.tour.saleMode === "PRIVATE" || detail.tour.saleMode === "BOTH"
      ? [{ id: "minimum" as const, ok: (detail.tour.minGroupSize ?? 0) >= 2 }]
      : []),
    { id: "images", ok: Math.max(detail.images.length, detail.tour.imageCount) >= 3 },
    {
      id: "days",
      ok:
        days.length === detail.tour.durationDays &&
        days.length > 0 &&
        days.every((day) => day.title && day.stops.length > 0),
    },
    { id: "included", ok: services(detail, "INCLUDED").length > 0 },
    { id: "cancelPolicy", ok: Boolean(detail.cancelPolicy?.trim()) },
  ] as const;
}

function Services({ title, items, included }: { title: string; items: string[]; included: boolean }) {
  const t = useTranslations("tours");
  const Icon = included ? CheckIcon : XIcon;
  return (
    <div className="min-w-0">
      <h3 className="mb-1.5 font-medium">{title}</h3>
      {items.length ? (
        <ul className="flex flex-col gap-1.5">
          {items.map((item, index) => (
            <li key={index} className="flex gap-2">
              <Icon
                aria-hidden="true"
                className={cn("mt-0.5 size-4 shrink-0", included ? "text-accent-foreground" : "text-muted-foreground")}
              />
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">{t("noneYet")}</p>
      )}
    </div>
  );
}

function PublishChecklist({ detail }: { detail: CompanyTourDetail }) {
  const t = useTranslations("tours");
  const checks = publishChecks(detail);
  const missing = checks.filter((check) => !check.ok).length;
  return (
    <Panel>
      <PanelHeader
        title={t("checklist")}
        description={missing ? t("checklistMissing", { count: missing }) : t("checklistReady")}
      />
      <PanelBody>
        <ul className="flex flex-col gap-2">
          {checks.map((check) => (
            <li key={check.id} className="flex gap-2 text-sm">
              {check.ok ? (
                <CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-foreground" />
              ) : (
                <XIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
              )}
              <span className={check.ok ? "text-muted-foreground" : undefined}>
                {t(`check.${check.id}`)}
                <span className="sr-only"> ({check.ok ? t("checkOk") : t("checkMissing")})</span>
              </span>
            </li>
          ))}
        </ul>
      </PanelBody>
    </Panel>
  );
}

function InfoTab({ detail }: { detail: CompanyTourDetail }) {
  const t = useTranslations("tours");
  const locale = useLocale();
  const saleMode = useEnumLabel("saleMode");
  const { tour } = detail;
  const isDraft = tour.status === "DRAFT" || tour.status === "REJECTED";
  const destinations = detail.destinations.map((item) => item.name);
  const portalUrl = `${siteConfig.portalUrl}/tour/${tour.slug}`;

  return (
    <PageColumns
      aside={
        <>
          {isDraft ? <PublishChecklist detail={detail} /> : null}
          <Panel>
            <PanelHeader title={t("quickInfo")} />
            <PanelBody>
              <DescriptionList
                items={[
                  { label: t("code"), value: tour.code ?? "—" },
                  { label: t("destinations"), value: destinations.join(", ") || "—" },
                  { label: t("category"), value: tour.categoryName ?? "—" },
                  {
                    label: t("duration"),
                    value: t("days", { days: tour.durationDays ?? 0, nights: tour.durationNights ?? 0 }),
                  },
                  { label: t("departFrom"), value: tour.departFrom ?? "—" },
                  ...(tour.pickup ? [{ label: t("pickup"), value: tour.pickup }] : []),
                  { label: t("transport"), value: detail.transport || "—" },
                  { label: t("saleMode"), value: saleMode(tour.saleMode) },
                  ...(takesQuotes(tour)
                    ? [
                        {
                          label: t("privateTour"),
                          value: t("privateTourValue", {
                            count: tour.minGroupSize ?? 0,
                            price: tour.referencePrice ? formatCurrency(tour.referencePrice, locale) : "—",
                          }),
                        },
                      ]
                    : []),
                  { label: t("updatedAt"), value: tour.updatedAt ? formatDateTime(tour.updatedAt) : "—" },
                ]}
              />
            </PanelBody>
          </Panel>
          {tour.status === "PUBLISHED" ? (
            <Callout tone="tint">
              {t("onPortal")}{" "}
              <a href={portalUrl} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">
                {portalUrl.replace(/^https?:\/\//, "")}
              </a>
            </Callout>
          ) : null}
        </>
      }
    >
      <Panel>
        <PanelHeader title={t("images")} count={detail.images.length} />
        <PanelBody>
          {detail.images.length ? (
            <ul aria-label={t("images")} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {detail.images.slice(0, 8).map((image, index) => (
                <li key={index} className={index === 0 ? "col-span-2 row-span-2" : undefined}>
                  <CoverImage src={image.url} alt={image.alt ?? tour.title} className="aspect-4/3 w-full" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">{t("noImagesPublish")}</p>
          )}
          {tour.summary ? <p className="mt-3 whitespace-pre-line">{tour.summary}</p> : null}
        </PanelBody>
      </Panel>
      <Panel>
        <PanelHeader title={t("itinerary")} />
        {detail.itinerary.length ? (
          <PanelBody>
            <Itinerary
              days={detail.itinerary.map((day, index) => ({
                id: String(day.dayNo ?? index + 1),
                title: t("dayNumber", { day: day.dayNo ?? index + 1 }),
                detail: day.title,
                stops: day.stops.map((stop, at) => ({
                  id: `${index}-${at}`,
                  time: stop.atTime?.slice(0, 5) ?? "",
                  title: stop.title,
                  state: "todo",
                  minor: true,
                })),
              }))}
            />
          </PanelBody>
        ) : (
          <EmptyState title={t("noItinerary")} />
        )}
      </Panel>
      <Panel>
        <PanelHeader title={t("services")} />
        <PanelBody className="grid gap-5 sm:grid-cols-2">
          <Services title={t("included")} items={services(detail, "INCLUDED")} included />
          <Services title={t("excluded")} items={services(detail, "EXCLUDED")} included={false} />
        </PanelBody>
      </Panel>
      <Panel>
        <PanelHeader title={t("cancelPolicy")} />
        <PanelBody>
          <p className={cn("whitespace-pre-line", !detail.cancelPolicy && "text-muted-foreground")}>
            {detail.cancelPolicy || t("noCancelPolicyPublish")}
          </p>
        </PanelBody>
      </Panel>
    </PageColumns>
  );
}

function TourActions({ detail }: { detail: CompanyTourDetail }) {
  const t = useTranslations("tours");
  const tCommon = useTranslations("common");
  const submit = useSubmitTour();
  const visibility = useSetTourVisibility();
  const company = useCompanyQuery();
  const { tour } = detail;
  const canSubmit = tour.status === "DRAFT" || tour.status === "REJECTED";
  const isReady = publishChecks(detail).every((check) => check.ok) && isVerified(company.data?.verifyStatus);
  const portalUrl = `${siteConfig.portalUrl}/tour/${tour.slug}`;
  const isReviewing = tour.status === "PENDING" || tour.status === "SUBMITTED";
  return (
    <Can permission="tour:manage">
      {isReviewing ? null : (
        <Button asChild variant="outline">
          <Link href={`/tours/${tour.slug}/edit`}>
            <PencilIcon aria-hidden="true" />
            {t("edit")}
          </Link>
        </Button>
      )}
      {tour.status === "PUBLISHED" ? (
        <>
          <ConfirmDialog
            trigger={
              <Button variant="outline">
                <EyeOffIcon aria-hidden="true" />
                {t("hide")}
              </Button>
            }
            title={t("hideTitle")}
            description={t("hideHint")}
            confirmLabel={t("hide")}
            onConfirm={() => visibility.run({ tourId: tour.id, hidden: true }, t("hidden", { name: tour.title }))}
          />
          <Button
            variant="outline"
            onClick={() => void navigator.clipboard.writeText(portalUrl).then(() => toast.success(tCommon("copied")))}
          >
            <CopyIcon aria-hidden="true" />
            {t("copyLink")}
          </Button>
        </>
      ) : null}
      {tour.status === "HIDDEN" ? (
        <Button
          disabled={visibility.isPending}
          onClick={() =>
            void visibility
              .run({ tourId: tour.id, hidden: false }, t("shown", { name: tour.title }))
              .catch(() => undefined)
          }
        >
          <EyeIcon aria-hidden="true" />
          {t("show")}
        </Button>
      ) : null}
      {canSubmit ? (
        <ConfirmDialog
          trigger={
            <Button disabled={!isReady}>
              <SendIcon aria-hidden="true" />
              {t("submitForReview")}
            </Button>
          }
          title={t("submitTitle")}
          description={t("submitHint")}
          confirmLabel={t("submitForReview")}
          onConfirm={() => submit.run(tour.id, t("submitted", { name: tour.title }))}
        />
      ) : null}
    </Can>
  );
}

function TourHeader({ detail }: { detail: CompanyTourDetail }) {
  const t = useTranslations("tours");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const saleMode = useEnumLabel("saleMode");
  const company = useCompanyQuery();
  const departures = useTourDeparturesQuery(sellsSeats(detail.tour) ? detail.tour.id : undefined);
  const bookings = useCompanyBookingsQuery();
  const quotes = useQuotesQuery();
  const { tour } = detail;
  const base = `/tours/${tour.slug}`;
  const today = todayIso();
  const isDraft = tour.status === "DRAFT" || tour.status === "REJECTED";
  const isReviewing = tour.status === "PENDING" || tour.status === "SUBMITTED";
  const destinations = detail.destinations.map((item) => item.name);
  const price = tour.priceFrom ?? tour.referencePrice;
  const meta = [
    tour.code,
    destinations.join(", "),
    t("days", { days: tour.durationDays ?? 0, nights: tour.durationNights ?? 0 }),
    tour.departFrom ? t("startsFrom", { place: tour.departFrom }) : null,
    price ? t("fromPrice", { price: formatCurrency(price, locale) }) : null,
    saleMode(tour.saleMode),
  ].filter(Boolean);

  const tabs = [
    { href: base, label: t("tabInfo"), exact: true },
    ...(sellsSeats(tour)
      ? [
          {
            href: `${base}/departures`,
            label: t("departures"),
            count: departures.data?.filter((item) => (item.departDate ?? "") >= today).length,
          },
          {
            href: `${base}/bookings`,
            label: t("tabBookings"),
            count: bookings.data?.filter((item) => item.tourId === tour.id && item.status === "PENDING").length,
          },
        ]
      : []),
    ...(takesQuotes(tour)
      ? [
          {
            href: `${base}/quotes`,
            label: t("tabQuotes"),
            count: quotes.data?.filter((item) => item.tourId === tour.id && item.status === "NEW").length,
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: t("listTitle"), href: "/tours" }, { label: tour.code ?? tour.title }]}
        title={tour.title}
        badges={<StatusBadge name="tourStatus" value={tour.status} />}
        description={meta.join(" · ")}
        actions={<TourActions detail={detail} />}
      />
      {isDraft && company.data && !isVerified(company.data.verifyStatus) ? (
        <Callout
          tone="warning"
          title={t("verifyFirst")}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/verification">{t("verifyNow")}</Link>
            </Button>
          }
        />
      ) : null}
      {tour.status === "REJECTED" && tour.reviewNote ? (
        <Callout tone="destructive" title={t("rejectedTitle")}>
          {tour.reviewNote}
        </Callout>
      ) : null}
      {isReviewing ? (
        <Callout
          tone="info"
          title={t("pendingTitle")}
          action={
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                void navigator.clipboard.writeText(String(tour.id)).then(() => toast.success(tCommon("copied")))
              }
            >
              <CopyIcon aria-hidden="true" />
              {t("copyId", { id: tour.id })}
            </Button>
          }
        >
          {t("pendingHint")}
        </Callout>
      ) : null}
      {tour.status === "HIDDEN" ? <Callout tone="tint">{t("hiddenHint")}</Callout> : null}
      {tabs.length > 1 ? <LinkTabs label={t("tabsLabel")} tabs={tabs} /> : null}
    </>
  );
}

/** One tour of the company: its content, departures, holds and private group requests, one tab each. */
export function TourDetailPage({ slug, tab = "info" }: { slug: string; tab?: TourTab }) {
  const query = useTourDetail(slug);
  if (isNotFound(query.error) && !query.data) return <TourNotFound />;
  return (
    <QueryState query={query} rows={8}>
      {(detail) => (
        <>
          <TourHeader detail={detail} />
          {tab === "departures" && sellsSeats(detail.tour) ? (
            <DeparturePanel tourId={detail.tour.id} />
          ) : tab === "bookings" && sellsSeats(detail.tour) ? (
            <BookingTable tourId={detail.tour.id} />
          ) : tab === "quotes" && takesQuotes(detail.tour) ? (
            <QuoteTable tourId={detail.tour.id} />
          ) : (
            <InfoTab detail={detail} />
          )}
        </>
      )}
    </QueryState>
  );
}
