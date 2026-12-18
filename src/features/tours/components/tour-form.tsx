"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { FormProvider, useForm, type FieldPath } from "react-hook-form";
import { toast } from "sonner";

import type { TourDetail } from "@/shared/api/contract";
import { useDestinationsQuery } from "@/shared/data/tours";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { ActionBar } from "@/shared/ui/action-bar";
import { Button } from "@/shared/ui/button";
import { Stepper } from "@/shared/ui/stepper";

import { useRecentTours, useSubmitTour } from "../api/queries";
import { toursApi, type SavedTour } from "../api/tours-api";
import { createTourSchema, type TourInput } from "../types/tours";
import { TourContentStep, TourDaysStep, TourDeparturesStep, TourInfoStep } from "./tour-steps";

type StepDefinition = {
  id: "Info" | "Days" | "Content" | "Departures";
  fields: FieldPath<TourInput>[];
  Step: () => ReactNode;
};
const STEPS: StepDefinition[] = [
  {
    id: "Info",
    fields: [
      ...(["title", "slug", "categoryId", "durationDays", "durationNights", "departFrom"] as const),
      ...(["transport", "description", "cancelPolicy"] as const),
    ],
    Step: TourInfoStep,
  },
  { id: "Days", fields: ["days"], Step: TourDaysStep },
  {
    id: "Content",
    fields: ["primaryDestinationId", "otherDestinationIds", "images", "included", "excluded"],
    Step: TourContentStep,
  },
  { id: "Departures", fields: ["departures"], Step: TourDeparturesStep },
];

/**
 * New tour, or `existing` to edit one. Departures of an existing tour are
 * changed on its own page, so that step is left out.
 */
export function TourForm({ defaultValues, existing }: { defaultValues: TourInput; existing?: TourDetail }) {
  const t = useTranslations("tours");
  const tv = useTranslations("validation");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const destinations = useDestinationsQuery();
  const { put } = useRecentTours();
  const submitTour = useSubmitTour();
  const steps = existing ? STEPS.slice(0, 3) : STEPS;
  const [step, setStep] = useState(0);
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
  const { isDirty, isSubmitting, isSubmitSuccessful } = form.formState;
  useUnsavedChanges(isDirty && !isSubmitting && !isSubmitSuccessful, t("leaveWarning"));

  const save = async (values: TourInput) => {
    const detail = await toursApi.save(values, { saved, destinations: destinations.data ?? [], onSaved: setSaved });
    put(detail);
    return detail;
  };
  const saveDraft = useFormSubmit(form, async (values) => {
    const { tour } = await save(values);
    toast.success(existing ? tCommon("saved") : t("draftSaved", { name: tour.title }));
    router.push(`/tours/${tour.slug}`);
  });
  const saveAndSubmit = useFormSubmit(form, async (values) => {
    const { tour } = await save(values);
    await submitTour.mutate(tour.id);
    toast.success(t("submitted", { name: tour.title }));
    router.push(`/tours/${tour.slug}`);
  });

  async function goTo(target: number) {
    if (target > step && !(await form.trigger(steps[step].fields, { shouldFocus: true }))) return;
    // One block per day of the tour; days beyond a shortened tour are dropped.
    const { days, durationDays } = form.getValues();
    if (days.length !== durationDays) {
      form.setValue(
        "days",
        Array.from({ length: durationDays }, (_, index) => days[index] ?? { title: "", stops: [] }),
      );
    }
    setStep(target);
    window.scrollTo({ top: 0 });
  }

  const isLast = step === steps.length - 1;
  const { Step } = steps[step];
  return (
    <FormProvider {...form}>
      <Stepper
        label={existing ? t("edit") : t("create")}
        steps={steps.map(({ id }) => ({ id, title: t(`step${id}`), detail: t(`step${id}Short`) }))}
        current={step}
        onStepClick={(index) => void goTo(index)}
      />
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!isLast) void goTo(step + 1);
          else if (existing) void saveDraft(event);
          else void saveAndSubmit(event);
        }}
      >
        <Step />
        <ActionBar info={t("stepOf", { step: step + 1, total: steps.length })}>
          {step > 0 ? (
            <Button variant="outline" disabled={isSubmitting} onClick={() => void goTo(step - 1)}>
              {tCommon("back")}
            </Button>
          ) : (
            <Button variant="outline" asChild>
              <Link href={existing ? `/tours/${existing.tour.slug}` : "/tours"}>{tCommon("cancel")}</Link>
            </Button>
          )}
          {isLast && !existing ? (
            <Button variant="outline" disabled={isSubmitting} onClick={() => void saveDraft()}>
              {t("saveDraft")}
            </Button>
          ) : null}
          <Button type="submit" disabled={isSubmitting || !destinations.data}>
            {isSubmitting ? <Loader2Icon aria-hidden="true" className="animate-spin" /> : null}
            {isLast ? (existing ? tCommon("save") : t("submitForReview")) : tCommon("continue")}
          </Button>
        </ActionBar>
      </form>
    </FormProvider>
  );
}
