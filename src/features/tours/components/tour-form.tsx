"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { CheckIcon, CircleIcon, Loader2Icon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { TourDetail } from "@/shared/api/contract";
import { tourKeys, useDestinationsQuery } from "@/shared/data/tours";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { ActionBar } from "@/shared/ui/action-bar";
import { Button } from "@/shared/ui/button";
import { CoverImage } from "@/shared/ui/cover-image";
import { PageColumns } from "@/shared/ui/page-columns";
import { Panel, PanelHeader, PanelBody } from "@/shared/ui/panel";
import { ProgressBar } from "@/shared/ui/progress-bar";
import { formatCurrency } from "@/shared/utils/format";

import { useRecentTours, useSetTourStatus } from "../api/queries";
import { toursApi, type SavedTour } from "../api/tours-api";
import { contentChecks, createTourSchema, type TourInput } from "../types/tours";
import { TourContentStep, TourInfoStep } from "./tour-steps";

export function TourForm({ defaultValues, existing }: { defaultValues: TourInput; existing?: TourDetail }) {
  const locale = useLocale();
  const sale = useTranslations("enums.saleMode");
  const list = useTranslations("tourList");
  const t = useTranslations("tours");
  const tv = useTranslations("validation");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const destinations = useDestinationsQuery();
  const { put } = useRecentTours();
  const setStatus = useSetTourStatus();
  const client = useQueryClient();
  const [saved, setSaved] = useState<SavedTour | null>(
    existing
      ? {
          tour: existing.tour,
          departures: existing.departures.map(({ date, ...item }) => ({
            ...item,
            tourId: existing.tour.id,
            departDate: date,
          })),
        }
      : null,
  );
  const schema = useMemo(() => createTourSchema(tv), [tv]);
  const form = useForm<TourInput>({ resolver: zodResolver(schema), defaultValues });
  const { isDirty, isSubmitting } = form.formState;
  /** Set once everything is stored. A draft saved in part still has something to lose. */
  const [isDone, setIsDone] = useState(false);
  useUnsavedChanges(isDirty && !isSubmitting && !isDone, t("leaveWarning"));

  const save = async (values: TourInput) => {
    const result = await toursApi.save(values, { saved, destinations: destinations.data ?? [], onSaved: setSaved });
    put(result.detail);
    await client.invalidateQueries({ queryKey: tourKeys.company });
    return result;
  };
  const leave = (slug: string) => {
    setIsDone(true);
    router.push(`/tours/${slug}`);
  };
  const saveDraft = useFormSubmit(form, async (values) => {
    const { detail, isComplete } = await save(values);
    if (!isComplete) {
      toast.warning(t("draftPartial"));
      return;
    }
    toast.success(existing ? tCommon("saved") : t("draftSaved", { name: detail.tour.title }));
    leave(detail.tour.slug);
  });
  const saveAndPublish = useFormSubmit(form, async (values) => {
    const { detail } = await save(values);
    await setStatus.mutate({ detail, action: "publish" });
    toast.success(t("publishDone", { name: detail.tour.title }));
    leave(detail.tour.slug);
  });

  const values = useWatch({ control: form.control, defaultValue: defaultValues });
  const content = contentChecks(values);
  const checks = [
    { id: "title", ok: (values.title?.trim().length ?? 0) >= 10 },
    { id: "destination", ok: !!values.primaryDestinationId && !!values.categoryId },
    { id: "origin", ok: !!values.departFrom?.trim() },
    ...(values.saleMode !== "JOIN" ? [{ id: "minimum" as const, ok: (values.minGroupSize ?? 0) >= 2 }] : []),
    { id: "images", ok: content.images },
    { id: "days", ok: content.days },
    { id: "included", ok: content.included },
    { id: "cancelPolicy", ok: !!values.cancelPolicy?.trim() },
  ] as const;
  const done = checks.filter((c) => c.ok).length,
    ready = done === checks.length;
  const canPublish = !existing || existing.tour.status === "DRAFT";
  const status = ready ? t("checklistReady") : t("checklistMissing", { count: checks.length - done });
  const aside = (
    <>
      <Panel>
        <PanelHeader title={t("checklist")} description={status} />
        <PanelBody>
          <ProgressBar value={done} max={checks.length} label={t("checklist")} />
          <ul className="space-y-2">
            {checks.map(({ id, ok }) => {
              const Icon = ok ? CheckIcon : CircleIcon;
              return (
                <li key={id}>
                  <button
                    type="button"
                    className="flex gap-2 text-left text-sm hover:underline"
                    onClick={() => document.getElementById(id === "origin" ? "title" : id)?.scrollIntoView()}
                  >
                    <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span className="sr-only">{ok ? t("checkOk") : t("checkMissing")}</span>
                    {t(`check.${id}`)}
                  </button>
                </li>
              );
            })}
          </ul>
        </PanelBody>
      </Panel>
      <Panel>
        <PanelHeader title={t("previewCard")} />
        <PanelBody>
          <CoverImage className="aspect-video w-full" src={values.images?.[0]?.url} alt="" />
          <p className="font-semibold wrap-anywhere">{values.title || t("namePlaceholder")}</p>
          <p className="text-sm text-muted-foreground">
            {values.departFrom} · {t("days", { days: values.durationDays ?? 1, nights: values.durationNights ?? 0 })}
          </p>
          <p className="text-sm wrap-anywhere">{values.summary}</p>
          <p className="text-sm font-medium">
            {sale(values.saleMode ?? "JOIN")}
            {values.saleMode !== "JOIN" && values.referencePrice
              ? " · " + list("referenceFrom", { price: formatCurrency(values.referencePrice, locale) })
              : null}
          </p>
        </PanelBody>
      </Panel>
    </>
  );
  return (
    <FormProvider {...form}>
      <form noValidate className="flex flex-col gap-4" onSubmit={canPublish && ready ? saveAndPublish : saveDraft}>
        <PageColumns stickyAside aside={aside}>
          <TourInfoStep />
          <TourContentStep />
        </PageColumns>
        <ActionBar info={status}>
          <Button variant="outline" asChild>
            <Link href={existing ? `/tours/${existing.tour.slug}` : "/tours"}>{tCommon("cancel")}</Link>
          </Button>
          {canPublish && (
            <Button variant="outline" disabled={isSubmitting || !destinations.data} onClick={() => void saveDraft()}>
              {t("saveDraft")}
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting || !destinations.data || !ready}>
            {isSubmitting && <Loader2Icon aria-hidden className="animate-spin" />}
            {canPublish ? t("publish") : tCommon("save")}
          </Button>
        </ActionBar>
      </form>
    </FormProvider>
  );
}
