"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { isOneOf, WORK_MARKS } from "@/shared/api/enums";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { FieldGroup, FieldTitle } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { OptionCards } from "@/shared/ui/option-card";
import { todayIso } from "@/shared/utils/format";

import { useCorrectAttendance } from "../api/queries";
import { createCorrectionSchema, type CorrectionInput } from "../types/hr";

export type CorrectionTarget = { employeeId: number; fullName: string; workDate: string; mark: string | null };

/** Sets the mark of one person on one day, with the reason kept in the log. */
export function CorrectionDialog({ target, onClose }: { target: CorrectionTarget; onClose: () => void }) {
  const t = useTranslations("attendance");
  const tv = useTranslations("validation");
  const markLabel = useEnumLabel("workMark");
  const correct = useCorrectAttendance();
  const schema = useMemo(() => createCorrectionSchema(tv), [tv]);
  const form = useForm<CorrectionInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      workDate: target.workDate,
      mark: isOneOf(WORK_MARKS, target.mark) ? target.mark : "X",
      reason: "",
    },
  });
  const onSubmit = useFormSubmit(form, async (values) => {
    await correct.mutate({ employeeId: target.employeeId, values });
    toast.success(t("corrected", { name: target.fullName }));
    onClose();
  });
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("correct")}
      description={target.fullName}
      submitLabel={t("correctSubmit")}
      isPending={correct.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <TextField
          control={form.control}
          name="workDate"
          label={t("workDate")}
          type="date"
          max={todayIso()}
          className="sm:max-w-60"
          required
        />
        <Controller
          control={form.control}
          name="mark"
          render={({ field }) => (
            <div className="flex flex-col gap-2">
              <FieldTitle>{t("mark")}</FieldTitle>
              <OptionCards
                label={t("mark")}
                className="grid-cols-2 sm:grid-cols-3"
                options={WORK_MARKS.map((value) => ({ value, title: value, detail: markLabel(value) }))}
                value={field.value}
                onValueChange={field.onChange}
              />
            </div>
          )}
        />
        <TextareaField control={form.control} name="reason" label={t("reason")} rows={3} maxLength={500} required />
      </FieldGroup>
    </FormDialog>
  );
}
