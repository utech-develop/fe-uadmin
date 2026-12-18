"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";

import { GENDERS } from "@/shared/api/enums";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { SelectField, TextField } from "@/shared/ui/form/form-fields";
import { todayIso } from "@/shared/utils/format";

import { createParticipantSchema, PARTICIPANT_DEFAULTS, type ParticipantInput } from "../types/events";

export function ParticipantDialog({
  trigger,
  onSave,
  isPending = false,
}: {
  trigger: ReactNode;
  onSave: (values: ParticipantInput) => Promise<unknown> | void;
  isPending?: boolean;
}) {
  const t = useTranslations("events");
  const tv = useTranslations("validation");
  const genderLabel = useEnumLabel("gender");
  const [open, setOpen] = useState(false);
  const schema = useMemo(() => createParticipantSchema(tv), [tv]);
  const form = useForm<ParticipantInput>({ resolver: zodResolver(schema), defaultValues: PARTICIPANT_DEFAULTS });
  const onSubmit = useFormSubmit(form, async (input) => {
    await onSave(input);
    setOpen(false);
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(PARTICIPANT_DEFAULTS);
        setOpen(next);
      }}
      trigger={trigger}
      title={t("personAdd")}
      description={t("personAddHint")}
      submitLabel={t("personAdd")}
      isPending={isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <TextField control={form.control} name="fullName" label={t("fullName")} maxLength={120} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={form.control} name="phone" label={t("phone")} type="tel" inputMode="tel" maxLength={20} />
          <TextField control={form.control} name="email" label={t("email")} type="email" maxLength={254} />
          <TextField control={form.control} name="idNumber" label={t("idNumber")} maxLength={20} />
          <TextField control={form.control} name="birthDate" label={t("birthDate")} type="date" max={todayIso()} />
        </div>
        <SelectField
          control={form.control}
          name="gender"
          label={t("gender")}
          placeholder={t("choose")}
          className="sm:max-w-60"
          options={GENDERS.map((value) => ({ value, label: genderLabel(value) }))}
        />
      </FieldGroup>
    </FormDialog>
  );
}
