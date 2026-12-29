"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { Schedule } from "@/shared/api/contract";
import { SCHEDULE_KINDS } from "@/shared/api/enums";
import { usePermission } from "@/shared/auth/use-permission";
import { settingsOf, useEmployeesQuery, useSettingsQuery } from "@/shared/data/company";
import { eventTiming, useEventsQuery } from "@/shared/data/events";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { DescriptionList } from "@/shared/ui/description-list";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { SearchSelectField, TextField } from "@/shared/ui/form/form-fields";
import { OptionCards } from "@/shared/ui/option-card";
import { TextLink } from "@/shared/ui/text-link";
import { formatDateTime, toDateTimeInput, toOffsetDateTime } from "@/shared/utils/format";

import { useAssign, useSchedulesOfMonths, useUnassign } from "../api/queries";
import { createAssignmentSchema, type AssignmentInput } from "../types/hr";

/** Months (`YYYY-MM`) an assignment touches, at most the first and the last. */
const monthsOf = (startAt: string, endAt: string) =>
  [...new Set([startAt.slice(0, 7), endAt.slice(0, 7)])].filter((month) => /^\d{4}-\d{2}$/.test(month));

export type AssignmentStart = { employeeId?: number; date: string };

/** New assignment. Shows clashes with what the person already has before sending; the backend refuses them too. */
export function AssignDialog({ start, onClose }: { start: AssignmentStart; onClose: () => void }) {
  const t = useTranslations("schedule");
  const tv = useTranslations("validation");
  const tCommon = useTranslations("common");
  const kindLabel = useEnumLabel("scheduleKind");
  const employees = useEmployeesQuery();
  const settings = useSettingsQuery();
  const events = useEventsQuery();
  const assign = useAssign();
  const schema = useMemo(() => createAssignmentSchema(tv), [tv]);
  const form = useForm<AssignmentInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      ...{ employeeId: String(start.employeeId ?? ""), kind: "EVENT", eventId: "", roleId: "", title: "" },
      ...{ startAt: `${start.date}T08:00`, endAt: `${start.date}T17:30` },
    },
  });
  const { control, setValue, getValues } = form;
  const { isSubmitted } = form.formState;
  const [employeeId, kind, startAt, endAt] = useWatch({ control, name: ["employeeId", "kind", "startAt", "endAt"] });
  const schedules = useSchedulesOfMonths(monthsOf(startAt, endAt));
  const from = Date.parse(toOffsetDateTime(startAt) ?? "");
  const to = Date.parse(toOffsetDateTime(endAt) ?? "");
  // Comparisons with an unfinished date (NaN) are false, so nothing clashes yet.
  const clashes = (schedules.data ?? []).filter(
    (item) =>
      String(item.employeeId) === employeeId &&
      Date.parse(item.startAt ?? "") < to &&
      Date.parse(item.endAt ?? "") > from,
  );
  const openEvents = (events.data ?? []).filter((event) => ["live", "upcoming"].includes(eventTiming(event)));
  const roles = settingsOf(settings.data, "EVENT_ROLE");

  /** Title is the role in the event, until somebody types their own. */
  function fillTitle() {
    if (form.getFieldState("title").isTouched) return;
    const event = openEvents.find((item) => String(item.id) === getValues("eventId"));
    const role = roles.find((item) => String(item.id) === getValues("roleId"));
    setValue("title", (role?.name ?? event?.name ?? "").slice(0, 200), { shouldValidate: isSubmitted });
  }

  const onSubmit = useFormSubmit(form, async (values) => {
    await assign.mutate(values);
    const person = employees.data?.find((item) => String(item.id) === values.employeeId);
    toast.success(t("assigned", { name: person?.fullName ?? "" }));
    onClose();
  });

  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("assign")}
      description={t("assignHint")}
      submitLabel={t("assign")}
      isPending={assign.isPending}
      submitDisabled={clashes.length > 0}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <SearchSelectField
          control={control}
          name="employeeId"
          label={t("employee")}
          placeholder={t("chooseEmployee")}
          options={(employees.data ?? [])
            .filter((item) => item.status === "ACTIVE")
            .map((item) => ({ value: String(item.id), label: `${item.fullName} (${item.code})` }))}
          required
        />
        <Controller
          control={control}
          name="kind"
          render={({ field }) => (
            <OptionCards
              label={t("kind")}
              className="grid-cols-3"
              options={SCHEDULE_KINDS.map((value) => ({ value, title: kindLabel(value) }))}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />
        {kind === "EVENT" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <SearchSelectField
              control={control}
              name="eventId"
              label={t("event")}
              placeholder={t("chooseEvent")}
              options={openEvents.map((event) => ({ value: String(event.id), label: event.name }))}
              onValueChange={(value) => {
                const event = openEvents.find((item) => String(item.id) === value);
                if (event?.startAt) setValue("startAt", toDateTimeInput(event.startAt));
                if (event?.endAt) setValue("endAt", toDateTimeInput(event.endAt));
                fillTitle();
              }}
              required
            />
            <SearchSelectField
              control={control}
              name="roleId"
              label={t("role")}
              placeholder={tCommon("notSet")}
              options={roles.map((item) => ({ value: String(item.id), label: item.name }))}
              onValueChange={fillTitle}
            />
          </div>
        ) : null}
        <TextField control={control} name="title" label={t("work")} maxLength={200} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={control} name="startAt" label={t("startAt")} type="datetime-local" required />
          <TextField control={control} name="endAt" label={t("endAt")} type="datetime-local" required />
        </div>
        {clashes.length ? (
          <Callout tone="destructive" role="alert" title={t("clash")}>
            <ul>
              {clashes.map((item) => (
                <li key={item.id}>
                  {item.eventName ?? item.title}: {formatDateTime(item.startAt)} – {formatDateTime(item.endAt)}
                </li>
              ))}
            </ul>
          </Callout>
        ) : null}
      </FieldGroup>
    </FormDialog>
  );
}

/** One assignment, with a way to remove it. */
export function ScheduleDetailDialog({ schedule, onClose }: { schedule: Schedule; onClose: () => void }) {
  const t = useTranslations("schedule");
  const tCommon = useTranslations("common");
  const kindLabel = useEnumLabel("scheduleKind");
  const canManage = usePermission("staff:manage");
  const events = useEventsQuery();
  const unassign = useUnassign();
  const [isAsking, setIsAsking] = useState(false);
  const event = events.data?.find((item) => item.id === schedule.eventId);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{schedule.title}</DialogTitle>
          <DialogDescription>{schedule.fullName}</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <DescriptionList
            items={[
              { label: t("kind"), value: kindLabel(schedule.kind) },
              ...(schedule.eventName
                ? [
                    {
                      label: t("event"),
                      value: event ? (
                        <TextLink href={`/events/${event.code}`}>{schedule.eventName}</TextLink>
                      ) : (
                        schedule.eventName
                      ),
                    },
                  ]
                : []),
              { label: t("startAt"), value: formatDateTime(schedule.startAt) },
              { label: t("endAt"), value: formatDateTime(schedule.endAt) },
            ]}
          />
          {isAsking ? (
            <Callout tone="warning" role="alert" className="mt-4">
              {t("removeHint", { name: schedule.fullName })}
            </Callout>
          ) : null}
        </DialogBody>
        <DialogFooter>
          {canManage ? (
            <Button
              variant={isAsking ? "destructive" : "outline"}
              disabled={unassign.isPending}
              onClick={() => {
                if (!isAsking) return setIsAsking(true);
                void unassign.run(schedule.id, t("removed")).then(onClose, () => undefined);
              }}
            >
              <Trash2Icon aria-hidden="true" />
              {isAsking ? t("removeConfirm") : t("remove")}
            </Button>
          ) : null}
          <Button variant="outline" onClick={onClose}>
            {tCommon("close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
