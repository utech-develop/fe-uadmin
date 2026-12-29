"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BellIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { TextareaField, TextField } from "@/shared/ui/form/form-fields";

import { useSendNotification } from "../api/queries";
import type { NotificationTarget } from "../api/system-api";
import { createNoticeSchema, NOTICE_DEFAULTS, type NoticeInput } from "../types/system";

/** Writes one message to the bell of an account. `name` says who gets it. */
export function NotifyDialog({ target, name }: { target: NotificationTarget; name: string }) {
  const t = useTranslations("system.notify");
  const tv = useTranslations("validation");
  const [open, setOpen] = useState(false);
  const send = useSendNotification();
  const schema = useMemo(() => createNoticeSchema(tv), [tv]);
  const form = useForm<NoticeInput>({ resolver: zodResolver(schema), defaultValues: NOTICE_DEFAULTS });
  const changeOpen = (next: boolean) => {
    if (next) form.reset(NOTICE_DEFAULTS);
    setOpen(next);
  };
  const onSubmit = useFormSubmit(form, async (values) => {
    await send.mutate({ ...target, ...values });
    toast.success(t("sent", { name }));
    setOpen(false);
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={changeOpen}
      trigger={
        <Button variant="outline">
          <BellIcon aria-hidden="true" />
          {t("open")}
        </Button>
      }
      title={t("title", { name })}
      description={t("hint")}
      submitLabel={t("submit")}
      isPending={send.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <TextField
          control={form.control}
          name="title"
          label={t("subject")}
          autoComplete="off"
          maxLength={200}
          required
        />
        <TextareaField control={form.control} name="body" label={t("body")} maxLength={1000} rows={4} required />
      </FieldGroup>
    </FormDialog>
  );
}
