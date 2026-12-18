"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";

import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { FormDialog } from "@/shared/ui/form/form-dialog";

import { createStopSchema, STOP_DEFAULTS, type StopInput } from "../types/events";
import { StopFields } from "./stop-fields";

/** Adds a stop, or edits one that is not saved yet while the event is being created. */
export function StopDialog({
  trigger,
  initial,
  onSave,
  isPending = false,
}: {
  trigger: ReactNode;
  initial?: Partial<StopInput>;
  onSave: (values: StopInput) => Promise<unknown> | void;
  isPending?: boolean;
}) {
  const t = useTranslations("events");
  const tv = useTranslations("validation");
  const [open, setOpen] = useState(false);
  const schema = useMemo(() => createStopSchema(tv), [tv]);
  const values = { ...STOP_DEFAULTS, ...initial };
  const form = useForm<StopInput>({ resolver: zodResolver(schema), defaultValues: values });
  const onSubmit = useFormSubmit(form, async (input) => {
    await onSave(input);
    setOpen(false);
  });
  const title = initial?.name ? t("stopEdit") : t("stopAdd");
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(values);
        setOpen(next);
      }}
      trigger={trigger}
      title={title}
      submitLabel={title}
      isPending={isPending}
      onSubmit={onSubmit}
    >
      <StopFields control={form.control} />
    </FormDialog>
  );
}
