"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { FormProvider, useForm, type FieldPath } from "react-hook-form";
import { toast } from "sonner";

import { eventKeys } from "@/shared/data/events";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { ActionBar } from "@/shared/ui/action-bar";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { Stepper } from "@/shared/ui/stepper";

import { eventsApi } from "../api/events-api";
import { ContactStep, InfoStep, PeopleStep, StopsStep } from "../components/create-steps";
import { createEventSchema, EVENT_DEFAULTS, type EventInput } from "../types/events";

const STEPS = [
  {
    id: "Info",
    fields: ["name", "kind", "departureId", "startAt", "endAt", "meetingPoint", "description"],
    Step: InfoStep,
  },
  { id: "Stops", fields: ["stops"], Step: StopsStep },
  { id: "People", fields: ["participants"], Step: PeopleStep },
  { id: "Contact", fields: ["contactName", "contactPhone"], Step: ContactStep },
] as const satisfies ReadonlyArray<{ id: string; fields: FieldPath<EventInput>[]; Step: () => React.ReactNode }>;

/** "Tạo sự kiện" in four steps. Nothing is sent before the last one; the event can also be saved early. */
export function EventCreatePage() {
  const t = useTranslations("events");
  const tv = useTranslations("validation");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const schema = useMemo(() => createEventSchema(tv), [tv]);
  const form = useForm<EventInput>({ resolver: zodResolver(schema), defaultValues: EVENT_DEFAULTS });
  const { isDirty, isSubmitting, isSubmitSuccessful } = form.formState;
  useUnsavedChanges(isDirty && !isSubmitting && !isSubmitSuccessful, t("leaveWarning"));

  const submit = useFormSubmit(form, async (values) => {
    try {
      const { event, failed } = await eventsApi.create(values, (done, total) => setProgress({ done, total }));
      await queryClient.invalidateQueries({ queryKey: eventKeys.all });
      if (failed.length) {
        toast.warning(t("createdPartly", { name: event.name }), { description: failed.slice(0, 5).join(", ") });
      } else toast.success(t("created", { name: event.name }));
      router.push(`/events/${event.code}`);
    } finally {
      setProgress(null);
    }
  });

  async function goTo(target: number) {
    if (target > step && !(await form.trigger([...STEPS[step].fields], { shouldFocus: true }))) return;
    setStep(target);
    window.scrollTo({ top: 0 });
  }

  const isLast = step === STEPS.length - 1;
  const { Step } = STEPS[step];
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: t("title"), href: "/events" }, { label: tPages("eventCreate.title") }]}
        title={tPages("eventCreate.title")}
        description={tPages("eventCreate.description")}
      />
      <Stepper
        label={tPages("eventCreate.title")}
        steps={STEPS.map(({ id }) => ({ id, title: t(`step${id}`), detail: t(`step${id}Short`) }))}
        current={step}
        onStepClick={(index) => void goTo(index)}
      />
      <FormProvider {...form}>
        <form
          className="flex flex-col gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (isLast) void submit(event);
            else void goTo(step + 1);
          }}
        >
          <Step />
          <ActionBar
            info={
              <span role="status">
                {progress ? t("creatingProgress", progress) : t("stepOf", { step: step + 1, total: STEPS.length })}
              </span>
            }
          >
            {step > 0 ? (
              <Button variant="outline" disabled={isSubmitting} onClick={() => void goTo(step - 1)}>
                {tCommon("back")}
              </Button>
            ) : (
              <Button variant="outline" asChild>
                <Link href="/events">{tCommon("cancel")}</Link>
              </Button>
            )}
            {step > 0 && !isLast ? (
              <Button variant="outline" disabled={isSubmitting} onClick={() => void submit()}>
                {t("saveNow")}
              </Button>
            ) : null}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2Icon aria-hidden="true" className="animate-spin" /> : null}
              {isLast ? t("createAction") : tCommon("continue")}
            </Button>
          </ActionBar>
        </form>
      </FormProvider>
    </>
  );
}
