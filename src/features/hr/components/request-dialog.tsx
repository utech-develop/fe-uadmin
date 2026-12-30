"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FilePlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { LEAVE_KINDS } from "@/shared/api/enums";
import { useEmployeesQuery } from "@/shared/data/company";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { SearchSelectField, SelectField, TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { todayIso } from "@/shared/utils/format";

import { useCreateRequest } from "../api/queries";
import { createLeaveSchema, type LeaveInput } from "../types/hr";

const defaults = (): LeaveInput => ({
  ...{ employeeId: "", kind: "LEAVE", reason: "" },
  ...{ fromAt: `${todayIso()}T08:00`, toAt: `${todayIso()}T17:30` },
});

/** A request written by the company for somebody who asked in person. It still waits for approval. */
export function RequestDialog() {
  const t = useTranslations("attendance");
  const tv = useTranslations("validation");
  const kindLabel = useEnumLabel("leaveKind");
  const employees = useEmployeesQuery();
  const create = useCreateRequest();
  const [open, setOpen] = useState(false);
  const schema = useMemo(() => createLeaveSchema(tv), [tv]);
  const form = useForm<LeaveInput>({ resolver: zodResolver(schema), defaultValues: defaults() });
  const { control } = form;
  const onSubmit = useFormSubmit(form, async (values) => {
    await create.mutate(values);
    const person = employees.data?.find((item) => String(item.id) === values.employeeId);
    toast.success(t("requestCreated", { name: person?.fullName ?? "" }));
    setOpen(false);
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(defaults());
        setOpen(next);
      }}
      trigger={
        <Button>
          <FilePlusIcon aria-hidden="true" />
          {t("createRequest")}
        </Button>
      }
      title={t("createRequest")}
      description={t("createRequestHint")}
      submitLabel={t("createRequest")}
      isPending={create.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <SearchSelectField
          control={control}
          name="employeeId"
          label={t("employee")}
          placeholder={t("chooseEmployee")}
          // The backend takes requests of working staff only.
          options={(employees.data ?? [])
            .filter((item) => item.status === "ACTIVE")
            .map((item) => ({ value: String(item.id), label: `${item.fullName} (${item.code})` }))}
          required
        />
        <SelectField
          control={control}
          name="kind"
          label={t("requestKind")}
          options={LEAVE_KINDS.map((value) => ({ value, label: kindLabel(value) }))}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={control} name="fromAt" label={t("fromAt")} type="datetime-local" required />
          <TextField control={control} name="toAt" label={t("toAt")} type="datetime-local" required />
        </div>
        <TextareaField control={control} name="reason" label={t("reason")} rows={3} maxLength={500} required />
      </FieldGroup>
    </FormDialog>
  );
}
