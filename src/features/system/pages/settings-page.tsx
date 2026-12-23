"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useId, useMemo } from "react";
import { useForm, type Control, type FieldPath } from "react-hook-form";
import { toast } from "sonner";

import type { SystemSettings } from "@/shared/api/contract";
import { SMS_PROVIDERS } from "@/shared/api/enums";
import { isMissingEndpoint } from "@/shared/data/system";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { ActionBar } from "@/shared/ui/action-bar";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { CheckboxField, NumberField, SelectField, TextField } from "@/shared/ui/form/form-fields";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { formatDateTime } from "@/shared/utils/format";

import { useSaveSettings, useSystemSettingsQuery } from "../api/queries";
import { NotConnected } from "../components/not-connected";
import { createSettingsSchema, settingsDefaults, type SettingsInput } from "../types/system";

const grid = "grid items-start gap-4 sm:grid-cols-2 columns:grid-cols-3";

/** One limit for both account types. The group name says which limit the two boxes belong to. */
function LimitRow({
  control,
  label,
  personal,
  organization,
  personalFixed,
  organizationHint,
}: {
  control: Control<SettingsInput>;
  label: string;
  personal?: FieldPath<SettingsInput>;
  organization: FieldPath<SettingsInput>;
  personalFixed?: number;
  organizationHint?: string;
}) {
  const t = useTranslations("system.settings");
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="grid gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-3">
      <p id={id} className="font-medium">
        {label}
      </p>
      {personal ? (
        <NumberField control={control} name={personal} label={t("personal")} min={1} required />
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-[13px] font-medium">{t("personal")}</p>
          <p className="flex min-h-10 items-center tabular-nums">{personalFixed}</p>
        </div>
      )}
      <NumberField
        control={control}
        name={organization}
        label={t("organization")}
        description={organizationHint}
        min={1}
        required
      />
    </div>
  );
}

function SettingsForm({ settings }: { settings: SystemSettings }) {
  const t = useTranslations("system.settings");
  const tv = useTranslations("validation");
  const tf = useTranslations("form");
  const providerLabel = useEnumLabel("smsProvider");
  const save = useSaveSettings();
  const schema = useMemo(
    () => createSettingsSchema(tv, { brandname: t("smsBrandnameError"), personalTooHigh: t("personalTooHigh") }),
    [t, tv],
  );
  const form = useForm<SettingsInput>({
    resolver: zodResolver(schema),
    defaultValues: settingsDefaults(settings),
  });
  const { isDirty, errors } = form.formState;
  const { control } = form;
  useUnsavedChanges(isDirty, tf("unsavedConfirm"));
  const onSubmit = useFormSubmit(form, async (values) => {
    const saved = await save.mutate(values);
    form.reset(settingsDefaults(saved));
    toast.success(t("saved"));
  });
  const errorCount = Object.keys(errors).length;
  const lastSaved = settings.updatedAt ? t("updatedAt", { time: formatDateTime(settings.updatedAt) }) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <Panel>
        <PanelHeader title={t("sms")} description={t("smsHint")} />
        <PanelBody>
          <div className={grid}>
            <SelectField
              control={control}
              name="smsProvider"
              label={t("smsProvider")}
              options={SMS_PROVIDERS.map((value) => ({ value, label: providerLabel(value) }))}
              required
            />
            <TextField
              control={control}
              name="smsBrandname"
              label={t("smsBrandname")}
              description={t("smsBrandnameHint")}
              autoComplete="off"
              maxLength={11}
              className="[&_input]:uppercase"
              required
            />
            <NumberField
              control={control}
              name="smsMonthlyQuota"
              label={t("smsMonthlyQuota")}
              description={t("smsUsed", { used: settings.smsUsed })}
              min={1}
              required
            />
          </div>
          <CheckboxField
            control={control}
            name="smsReminders"
            label={t("smsReminders")}
            description={t("smsRemindersHint")}
          />
        </PanelBody>
      </Panel>
      <Panel>
        <PanelHeader title={t("otp")} />
        <PanelBody>
          <div className={grid}>
            <NumberField control={control} name="otpTtlMinutes" label={t("otpTtlMinutes")} min={1} max={15} required />
            <NumberField
              control={control}
              name="otpMaxAttempts"
              label={t("otpMaxAttempts")}
              min={1}
              max={20}
              required
            />
            <NumberField
              control={control}
              name="otpLockMinutes"
              label={t("otpLockMinutes")}
              min={1}
              max={1440}
              required
            />
          </div>
        </PanelBody>
      </Panel>
      <Panel>
        <PanelHeader title={t("limits")} description={t("limitsHint")} />
        <PanelBody className="gap-0 divide-y">
          <LimitRow
            control={control}
            label={t("openEvents")}
            personal="personalOpenEvents"
            organization="organizationOpenEvents"
          />
          <LimitRow
            control={control}
            label={t("participants")}
            personal="personalParticipants"
            organization="organizationParticipants"
          />
          <LimitRow
            control={control}
            label={t("smsPerMonth")}
            personalFixed={settings.personalSms}
            organization="organizationSms"
            organizationHint={t("organizationSmsHint")}
          />
        </PanelBody>
      </Panel>
      <Panel>
        <PanelHeader title={t("reminders")} />
        <PanelBody>
          <div className={grid}>
            <NumberField
              control={control}
              name="defaultReminderMinutes"
              label={t("defaultReminderMinutes")}
              description={t("defaultReminderHint")}
              min={1}
              max={1440}
              required
            />
          </div>
        </PanelBody>
      </Panel>
      <ActionBar
        info={
          errorCount ? (
            <span role="alert" className="font-medium text-destructive">
              {t("errors", { count: errorCount })}
            </span>
          ) : (
            <span className="text-muted-foreground">
              {isDirty ? t("dirty") : [t("effective"), lastSaved].filter(Boolean).join(" ")}
            </span>
          )
        }
      >
        <Button variant="outline" disabled={!isDirty || save.isPending} onClick={() => form.reset()}>
          {t("reset")}
        </Button>
        <Button type="submit" disabled={!isDirty || save.isPending}>
          {t("submit")}
        </Button>
      </ActionBar>
    </form>
  );
}

/** SMS sending, one-time codes and the limits of each account type (SYS-4.3-05). */
export function SystemSettingsPage() {
  const tPages = useTranslations("pages");
  const query = useSystemSettingsQuery();
  return (
    <>
      <PageHeader title={tPages("adminSettings.title")} description={tPages("adminSettings.description")} />
      {isMissingEndpoint(query.error) ? (
        <NotConnected />
      ) : (
        <QueryState query={query} rows={8}>
          {(settings) => <SettingsForm settings={settings} />}
        </QueryState>
      )}
    </>
  );
}
