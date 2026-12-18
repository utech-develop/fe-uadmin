"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { TravelEvent } from "@/shared/api/contract";
import { REMINDER_CHANNELS, REMINDER_TARGETS } from "@/shared/api/enums";
import { useSubscriptionQuery } from "@/shared/data/company";
import { sortStops, stopTime } from "@/shared/data/events";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Callout } from "@/shared/ui/callout";
import { FieldGroup, FieldLabel } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { SearchSelectField, SelectField, TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { OptionCards } from "@/shared/ui/option-card";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { formatDateTime } from "@/shared/utils/format";

import { useAddReminder, useStopsQuery } from "../api/queries";
import {
  createReminderSchema,
  REMINDER_DEFAULTS,
  REMINDER_OFFSETS,
  REMINDER_TIMINGS,
  type ReminderInput,
} from "../types/events";

type ReminderDialogProps = { event: TravelEvent; trigger: ReactNode; defaults?: Partial<ReminderInput> };

/** Writes one reminder: to whom, by which channel, when. */
export function ReminderDialog({ event, trigger, defaults }: ReminderDialogProps) {
  const t = useTranslations("events");
  const tv = useTranslations("validation");
  const targetLabel = useEnumLabel("reminderTarget");
  const channelLabel = useEnumLabel("reminderChannel");
  const [open, setOpen] = useState(false);
  const stops = useStopsQuery(event.id);
  const subscription = useSubscriptionQuery();
  const add = useAddReminder(event.id);
  const schema = useMemo(() => createReminderSchema(tv), [tv]);
  const values = { ...REMINDER_DEFAULTS, ...defaults };
  const form = useForm<ReminderInput>({ resolver: zodResolver(schema), defaultValues: values });
  const [timing, channel, message] = useWatch({ control: form.control, name: ["timing", "channel", "message"] });

  const onSubmit = useFormSubmit(form, async (input) => {
    const stop = stops.data?.find((item) => String(item.id) === input.stopId);
    const time = stop ? stopTime(stop) : null;
    if (input.timing === "offset") {
      const sendAt = time ? Date.parse(time) - Number(input.offsetMinutes) * 60_000 : 0;
      if (sendAt <= Date.now()) {
        form.setError("offsetMinutes", { message: time ? tv("inFuture") : t("stopHasNoTime") });
        return;
      }
    }
    await add.mutate({ values: input, stopTime: time });
    toast.success(input.timing === "now" ? t("reminderSending") : t("reminderScheduled"));
    setOpen(false);
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(values);
        setOpen(next);
      }}
      trigger={trigger}
      title={t("reminderNew")}
      description={event.name}
      submitLabel={timing === "now" ? t("sendNow") : t("schedule")}
      isPending={add.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <Controller
          control={form.control}
          name="target"
          render={({ field }) => (
            <div className="flex flex-col gap-2">
              <FieldLabel asChild>
                <span>{t("target")}</span>
              </FieldLabel>
              <OptionCards
                label={t("target")}
                options={REMINDER_TARGETS.map((value) => ({ value, title: targetLabel(value) }))}
                value={field.value}
                onValueChange={field.onChange}
              />
            </div>
          )}
        />
        <Controller
          control={form.control}
          name="channel"
          render={({ field }) => (
            <div className="flex flex-col gap-2">
              <FieldLabel asChild>
                <span>{t("channel")}</span>
              </FieldLabel>
              <OptionCards
                label={t("channel")}
                options={REMINDER_CHANNELS.map((value) => ({
                  value,
                  title: channelLabel(value),
                  detail: t(`channelHint_${value}`),
                }))}
                value={field.value}
                onValueChange={field.onChange}
              />
            </div>
          )}
        />
        {channel === "SMS" && subscription.data?.smsBalance != null ? (
          <Callout tone={subscription.data.smsBalance > 0 ? "info" : "warning"}>
            {t("smsBalance", { count: subscription.data.smsBalance })}
          </Callout>
        ) : null}
        <SearchSelectField
          control={form.control}
          name="stopId"
          label={t("stop")}
          placeholder={t("stopAny")}
          options={sortStops(stops.data ?? []).map((stop) => ({
            value: String(stop.id),
            label: [stop.name, formatDateTime(stopTime(stop))].filter(Boolean).join(" · "),
          }))}
        />
        <Controller
          control={form.control}
          name="timing"
          render={({ field }) => (
            <div className="flex flex-col gap-2">
              <FieldLabel asChild>
                <span>{t("sendWhen")}</span>
              </FieldLabel>
              <SegmentedControl
                label={t("sendWhen")}
                options={REMINDER_TIMINGS.map((value) => ({ value, label: t(`timing_${value}`) }))}
                value={field.value}
                onValueChange={field.onChange}
              />
            </div>
          )}
        />
        {timing === "time" ? (
          <TextField
            control={form.control}
            name="scheduledAt"
            label={t("sendAt")}
            type="datetime-local"
            className="sm:max-w-64"
            required
          />
        ) : null}
        {timing === "offset" ? (
          <SelectField
            control={form.control}
            name="offsetMinutes"
            label={t("sendBefore")}
            className="sm:max-w-64"
            options={REMINDER_OFFSETS.map((minutes) => ({
              value: String(minutes),
              label: minutes >= 1440 ? t("oneDay") : t("minutes", { count: minutes }),
            }))}
          />
        ) : null}
        <TextareaField
          control={form.control}
          name="message"
          label={t("message")}
          description={t("messageLength", { count: message.length, max: 640 })}
          rows={4}
          maxLength={640}
          required
        />
      </FieldGroup>
    </FormDialog>
  );
}
