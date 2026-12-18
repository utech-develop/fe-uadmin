"use client";

import { CalendarIcon, CheckIcon, CopyIcon, MapPinIcon, PencilIcon, SendIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type { TourDetail } from "@/shared/api/contract";
import { Can } from "@/shared/auth";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { CoverImage } from "@/shared/ui/cover-image";
import { DescriptionList } from "@/shared/ui/description-list";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Itinerary } from "@/shared/ui/itinerary";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";

import { useSubmitTour, useTourDetail } from "../api/queries";
import { DeparturePanel } from "../components/departure-panel";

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

function Services({ title, items, included }: { title: string; items: string[]; included: boolean }) {
  if (!items.length) return null;
  const Icon = included ? CheckIcon : XIcon;
  return (
    <div className="min-w-0">
      <h3 className="mb-1.5 font-medium">{title}</h3>
      <ul className="flex flex-col gap-1.5">
        {items.map((item, index) => (
          <li key={index} className="flex gap-2">
            <Icon
              aria-hidden="true"
              className={
                included
                  ? "mt-0.5 size-4 shrink-0 text-accent-foreground"
                  : "mt-0.5 size-4 shrink-0 text-muted-foreground"
              }
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function TourBody({ detail }: { detail: TourDetail }) {
  const t = useTranslations("tours");
  const tCommon = useTranslations("common");
  const submit = useSubmitTour();
  const { tour } = detail;
  const isPending = tour.status === "PENDING" || tour.status === "SUBMITTED";
  const canSubmit = tour.status === "DRAFT" || tour.status === "REJECTED";
  const services = (kind: string) =>
    detail.inclusions.flatMap((item) => (item.kind === kind && item.content ? [item.content] : []));

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: t("title"), href: "/tours" }, { label: tour.title }]}
        title={tour.title}
        badges={<StatusBadge name="tourStatus" value={tour.status} />}
        description={
          <span className="flex flex-wrap gap-x-4 gap-y-1 [&_span]:flex [&_span]:items-center [&_span]:gap-1.5 [&_svg]:size-4">
            <span>
              <CalendarIcon aria-hidden="true" />
              {t("days", { days: tour.durationDays ?? 0, nights: tour.durationNights ?? 0 })}
            </span>
            <span>
              <MapPinIcon aria-hidden="true" />
              {[tour.departFrom, ...detail.destinations.map((item) => item.name)].filter(Boolean).join(" → ")}
            </span>
          </span>
        }
        actions={
          <Can permission="tour:manage">
            {isPending ? null : (
              <Button asChild variant="outline">
                <Link href={`/tours/${tour.slug}/edit`}>
                  <PencilIcon aria-hidden="true" />
                  {t("edit")}
                </Link>
              </Button>
            )}
            {canSubmit ? (
              <ConfirmDialog
                trigger={
                  <Button>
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
        }
      />
      {isPending ? (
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
      {canSubmit ? <Callout tone="warning">{t("draftHint")}</Callout> : null}
      {detail.images.length ? (
        <ul aria-label={t("images")} className="grid grid-cols-2 gap-2.5 columns:grid-cols-4">
          {detail.images.slice(0, 8).map((image, index) => (
            <li key={index}>
              <CoverImage src={image.url} alt={image.alt ?? tour.title} className="aspect-4/3 w-full" />
            </li>
          ))}
        </ul>
      ) : null}
      <PageColumns
        aside={
          <>
            <Panel>
              <PanelHeader title={t("information")} />
              <PanelBody>
                <DescriptionList
                  items={[
                    { label: t("category"), value: tour.categoryName ?? "—" },
                    { label: t("departFrom"), value: tour.departFrom ?? "—" },
                    { label: t("transport"), value: detail.transport || "—" },
                    { label: t("slug"), value: <span className="break-all">{tour.slug}</span> },
                    { label: t("tourId"), value: tour.id },
                  ]}
                />
              </PanelBody>
            </Panel>
            <Panel>
              <PanelHeader title={t("cancelPolicy")} />
              <PanelBody>
                <p className="whitespace-pre-line">{detail.cancelPolicy || t("noCancelPolicy")}</p>
              </PanelBody>
            </Panel>
          </>
        }
      >
        <DeparturePanel tourId={tour.id} />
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
        {detail.inclusions.length ? (
          <Panel>
            <PanelHeader title={t("services")} />
            <PanelBody className="grid gap-5 sm:grid-cols-2">
              <Services title={t("included")} items={services("INCLUDED")} included />
              <Services title={t("excluded")} items={services("EXCLUDED")} included={false} />
            </PanelBody>
          </Panel>
        ) : null}
      </PageColumns>
    </>
  );
}

export function TourDetailPage({ slug }: { slug: string }) {
  const query = useTourDetail(slug);
  if (isNotFound(query.error)) return <TourNotFound />;
  return (
    <QueryState query={query} rows={8}>
      {(detail) => <TourBody detail={detail} />}
    </QueryState>
  );
}
