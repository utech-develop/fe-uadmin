"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { isApiError } from "@/shared/api/api-error";
import type { TourSummary } from "@/shared/api/contract";
import { useCatalogueQuery, useTourDeparturesQuery } from "@/shared/data/tours";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useNow } from "@/shared/hooks/use-now";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { FieldGroup } from "@/shared/ui/field";
import { NumberField, TextareaField } from "@/shared/ui/form/form-fields";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { LoadMore } from "@/shared/ui/load-more";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { SearchInput } from "@/shared/ui/search-input";
import { StatusBadge } from "@/shared/ui/status-badge";
import { formatCurrency, formatDate, matchesText } from "@/shared/utils/format";

import { useReviewTour } from "../api/queries";
import { createReviewSchema, type ReviewInput } from "../types/tours";

/** Dates the company opened, the only part of an unpublished tour the backend lets an administrator read. */
function PendingDepartures({ tourId }: { tourId: number }) {
  const t = useTranslations("tourReview");
  const locale = useLocale();
  const query = useTourDeparturesQuery(tourId);
  return (
    <QueryState query={query} rows={2}>
      {(rows) =>
        rows.length ? (
          <div className="rounded-md border">
            <ItemList>
              {rows.slice(0, 5).map((row) => (
                <ItemRow
                  key={row.id}
                  title={formatDate(row.departDate)}
                  detail={[
                    row.adultPrice !== null && t("adultPrice", { price: formatCurrency(row.adultPrice, locale) }),
                    t("capacity", { count: row.capacity ?? 0 }),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                />
              ))}
            </ItemList>
          </div>
        ) : (
          <Callout tone="warning">{t("noDepartures", { id: tourId })}</Callout>
        )
      }
    </QueryState>
  );
}

const PAGE = 20;

export function TourReviewPage() {
  const t = useTranslations("tourReview");
  const tv = useTranslations("validation");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const now = useNow();
  const review = useReviewTour();
  const errorMessage = useApiErrorMessage();
  const catalogue = useCatalogueQuery();
  const [reviewed, setReviewed] = useState<TourSummary[]>([]);
  const [keyword, setKeyword] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const schema = useMemo(() => createReviewSchema(tv), [tv]);
  const form = useForm<ReviewInput>({
    resolver: zodResolver(schema),
    defaultValues: { tourId: undefined as unknown as number, reviewNote: "" },
  });
  const typedId = useDebouncedValue(useWatch({ control: form.control, name: "tourId" }), 400);

  async function send(approved: boolean) {
    const { tourId, reviewNote } = form.getValues();
    let tour: TourSummary;
    try {
      tour = await review.mutate({ tourId, approved, note: reviewNote });
    } catch (error) {
      // The backend only reviews tours that are waiting, and says so in English.
      const isNotWaiting = isApiError(error) && (error.status === 409 || error.status === 422);
      if (!isNotWaiting) {
        toast.error(errorMessage(error));
        throw error;
      }
      form.setError("tourId", { message: t("notWaiting", { id: tourId }) });
      return;
    }
    toast.success(approved ? t("approved") : t("rejected"));
    setReviewed((list) => [tour, ...list.filter((item) => item.id !== tour.id)]);
    form.reset();
  }
  async function isReady(approved: boolean) {
    const valid = await form.trigger();
    if (valid && !approved && !form.getValues("reviewNote").trim()) {
      form.setError("reviewNote", { message: t("noteRequired") }, { shouldFocus: true });
      return false;
    }
    return valid;
  }
  const [asking, setAsking] = useState<"approve" | "reject" | null>(null);
  const ask = async (kind: "approve" | "reject") => {
    if (await isReady(kind === "approve")) setAsking(kind);
  };

  const found = (catalogue.data ?? []).filter((tour) => matchesText(keyword, tour.title, tour.departFrom));
  const hasLeft = (tour: TourSummary) => tour.nextDeparture !== null && Date.parse(tour.nextDeparture) < now;
  return (
    <>
      <PageHeader title={tPages("tourReview.title")} description={tPages("tourReview.description")} />
      <PageColumns
        aside={
          <Panel>
            <PanelHeader title={t("reviewed")} count={reviewed.length} description={t("reviewedHint")} />
            {reviewed.length ? (
              <ItemList>
                {reviewed.map((tour) => (
                  <ItemRow
                    key={tour.id}
                    title={tour.title}
                    detail={t("number", { id: tour.id })}
                    trailing={<StatusBadge name="tourStatus" value={tour.status} />}
                  />
                ))}
              </ItemList>
            ) : (
              <p className="px-4.5 py-4 text-muted-foreground">{t("reviewedEmpty")}</p>
            )}
          </Panel>
        }
      >
        <Panel>
          <PanelHeader title={t("review")} description={t("reviewHint")} />
          <PanelBody>
            <Callout tone="warning">{t("blindNote")}</Callout>
            <FieldGroup>
              <NumberField
                control={form.control}
                name="tourId"
                label={t("tourId")}
                description={t("tourIdHint")}
                min={1}
                className="sm:max-w-60"
                required
              />
              {Number.isInteger(typedId) && typedId > 0 ? <PendingDepartures key={typedId} tourId={typedId} /> : null}
              <TextareaField
                control={form.control}
                name="reviewNote"
                label={t("note")}
                description={t("noteHint")}
                rows={3}
                maxLength={500}
              />
            </FieldGroup>
          </PanelBody>
          <PanelFooter className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" disabled={review.isPending} onClick={() => void ask("reject")}>
              {t("reject")}
            </Button>
            <Button disabled={review.isPending} onClick={() => void ask("approve")}>
              {review.isPending ? <Loader2Icon aria-hidden="true" className="animate-spin" /> : null}
              {t("approve")}
            </Button>
          </PanelFooter>
        </Panel>
        <Panel>
          <PanelHeader title={t("published")} count={catalogue.data?.length} />
          <div className="border-b px-4.5 py-3">
            <SearchInput
              label={t("searchLabel")}
              placeholder={t("searchLabel")}
              value={keyword}
              onChange={(event) => {
                setKeyword(event.target.value);
                setLimit(PAGE);
              }}
              className="sm:max-w-80"
            />
          </div>
          <QueryState query={catalogue} rows={4}>
            {() =>
              found.length ? (
                <>
                  <ItemList>
                    {found.slice(0, limit).map((tour) => (
                      <ItemRow
                        key={tour.id}
                        title={tour.title}
                        detail={[
                          t("number", { id: tour.id }),
                          tour.categoryName,
                          tour.nextDeparture && !hasLeft(tour) && t("next", { date: formatDate(tour.nextDeparture) }),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                        trailing={<StatusBadge name="tourStatus" value={tour.status} />}
                      />
                    ))}
                  </ItemList>
                  {found.length > limit ? (
                    <LoadMore shown={limit} total={found.length} onLoadMore={() => setLimit(limit + PAGE)} />
                  ) : null}
                </>
              ) : (
                <EmptyState title={keyword ? tCommon("noMatch") : t("noPublished")} />
              )
            }
          </QueryState>
        </Panel>
      </PageColumns>
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => !open && setAsking(null)}
        title={asking === "reject" ? t("rejectTitle") : t("approveTitle")}
        description={asking === "reject" ? t("rejectHint") : t("approveHint")}
        confirmLabel={asking === "reject" ? t("reject") : t("approve")}
        destructive={asking === "reject"}
        onConfirm={() => send(asking === "approve")}
      />
    </>
  );
}
