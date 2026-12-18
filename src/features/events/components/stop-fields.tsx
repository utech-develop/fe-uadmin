"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import type { Control } from "react-hook-form";

import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { CheckboxField, NumberField, TextareaField, TextField } from "@/shared/ui/form/form-fields";

import type { StopInput } from "../types/events";

/** Fields of one stop. What guides need every day is visible; map position and notes open on demand. */
export function StopFields({ control }: { control: Control<StopInput> }) {
  const t = useTranslations("events");
  const [more, setMore] = useState(false);
  return (
    <FieldGroup>
      <TextField control={control} name="name" label={t("stopName")} maxLength={200} required />
      <TextField control={control} name="address" label={t("address")} maxLength={300} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField control={control} name="gatherAt" label={t("gatherAt")} type="datetime-local" required />
        <TextField control={control} name="endAt" label={t("stopEndAt")} type="datetime-local" />
      </div>
      <CheckboxField
        control={control}
        name="requiresCheckin"
        label={t("requiresCheckin")}
        description={t("requiresCheckinHint")}
      />
      {more ? (
        <>
          <TextField control={control} name="startAt" label={t("stopStartAt")} type="datetime-local" />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField control={control} name="latitude" label={t("latitude")} step="any" inputMode="decimal" />
            <NumberField control={control} name="longitude" label={t("longitude")} step="any" inputMode="decimal" />
          </div>
          <TextareaField control={control} name="description" label={t("note")} rows={3} maxLength={2000} />
        </>
      ) : (
        <Button variant="link" className="w-fit px-0" onClick={() => setMore(true)}>
          {t("moreFields")}
        </Button>
      )}
    </FieldGroup>
  );
}
