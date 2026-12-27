"use client";

import { useTranslations } from "next-intl";

import { isVerified, useCompanyQuery } from "@/shared/data/company";
import { useTourCategoriesQuery } from "@/shared/data/tours";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel } from "@/shared/ui/panel";

import { useTourDetail } from "../api/queries";
import { TourForm } from "../components/tour-form";
import { toTourInput } from "../components/tour-format";
import { TOUR_DEFAULTS } from "../types/tours";

/** Only verified companies may publish tours (LINK-01). */
export function TourCreatePage() {
  const t = useTranslations("tours");
  const tPages = useTranslations("pages");
  const company = useCompanyQuery();
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: t("listTitle"), href: "/tours" }, { label: t("create") }]}
        title={tPages("tourCreate.title")}
        description={tPages("tourCreate.description")}
      />
      <QueryState query={company} rows={6}>
        {(data) =>
          isVerified(data.verifyStatus) ? (
            <TourForm defaultValues={TOUR_DEFAULTS} />
          ) : (
            <Panel>
              <EmptyState
                title={t("notVerified")}
                description={t("notVerifiedHint")}
                action={
                  <Button asChild>
                    <Link href="/verification">{t("openProfile")}</Link>
                  </Button>
                }
              />
            </Panel>
          )
        }
      </QueryState>
    </>
  );
}

export function TourEditPage({ slug }: { slug: string }) {
  const t = useTranslations("tours");
  const detail = useTourDetail(slug);
  const categories = useTourCategoriesQuery();
  const query = {
    data: detail.data && categories.data ? { detail: detail.data, categories: categories.data } : undefined,
    error: detail.error ?? categories.error,
    refetch: () => Promise.all([detail.refetch(), categories.refetch()]),
  };
  return (
    <>
      <PageHeader
        breadcrumb={[
          { label: t("listTitle"), href: "/tours" },
          { label: detail.data?.tour.title ?? slug, href: `/tours/${slug}` },
          { label: t("edit") },
        ]}
        title={t("editTitle")}
        description={detail.data?.tour.title}
      />
      {detail.data && !("description" in detail.data.tour) ? (
        <Callout tone="warning">{t("descriptionNote")}</Callout>
      ) : null}
      <QueryState query={query} rows={6}>
        {(data) =>
          data.detail.tour.status === "HIDDEN" ? (
            <Panel>
              <EmptyState
                title={t("hiddenEdit")}
                description={t("hiddenEditHint")}
                action={
                  <Button asChild variant="outline">
                    <Link href={`/tours/${slug}`}>{t("backToTour")}</Link>
                  </Button>
                }
              />
            </Panel>
          ) : (
            <TourForm existing={data.detail} defaultValues={toTourInput(data.detail, data.categories)} />
          )
        }
      </QueryState>
    </>
  );
}
