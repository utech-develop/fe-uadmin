"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState, type CSSProperties } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Button } from "@/shared/ui/button";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { TextField } from "@/shared/ui/form/form-fields";
import { maskPhone } from "@/shared/utils/format";
import { rules } from "@/shared/utils/validation";

import { useConfirmPhone, useRequestPhoneCode } from "../api/profile-api";

const CODE_TOAST_ID = "phone-development-code";
const CODE_TOAST_MS = 30_000;

function NewPhoneDialog({ onSent, onClose }: { onSent: (phone: string) => void; onClose: () => void }) {
  const t = useTranslations("auth.profile");
  const tv = useTranslations("validation");
  const request = useRequestPhoneCode();
  const schema = useMemo(() => z.object({ phone: rules.phoneVn(tv) }), [tv]);
  const form = useForm<{ phone: string }>({ resolver: zodResolver(schema), defaultValues: { phone: "" } });
  const onSubmit = useFormSubmit(form, async ({ phone }) => {
    const { developmentCode } = await request.mutate(phone);
    if (developmentCode) {
      toast.success(t("demoCode", { code: developmentCode }), {
        id: CODE_TOAST_ID,
        duration: CODE_TOAST_MS,
        style: { "--toast-duration": `${CODE_TOAST_MS}ms` } as CSSProperties,
      });
    }
    onSent(phone);
  });
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={t("changePhone")}
      description={t("newPhoneHint")}
      submitLabel={t("sendCode")}
      isPending={request.isPending}
      onSubmit={onSubmit}
      size="sm"
    >
      <TextField
        control={form.control}
        name="phone"
        type="tel"
        label={t("newPhone")}
        autoComplete="tel-national"
        required
      />
    </FormDialog>
  );
}

function CodeDialog({ phone, onClose }: { phone: string; onClose: () => void }) {
  const t = useTranslations("auth.profile");
  const confirm = useConfirmPhone();
  const schema = useMemo(() => z.object({ code: z.string().regex(/^\d{6}$/, t("sixDigits")) }), [t]);
  const form = useForm<{ code: string }>({ resolver: zodResolver(schema), defaultValues: { code: "" } });
  const onSubmit = useFormSubmit(form, async ({ code }) => {
    await confirm.mutate(code);
    toast.dismiss(CODE_TOAST_ID);
    toast.success(t("phoneChanged"));
    onClose();
  });
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={t("confirmTitle")}
      description={t("sentTo", { phone: maskPhone(phone) })}
      submitLabel={t("confirm")}
      isPending={confirm.isPending}
      onSubmit={onSubmit}
      size="sm"
    >
      <TextField
        control={form.control}
        name="code"
        label={t("code")}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        required
      />
    </FormDialog>
  );
}

/** New sign-in number, confirmed with a code sent to it. */
export function ChangePhoneButton() {
  const t = useTranslations("auth.profile");
  const [isOpen, setIsOpen] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const close = () => {
    setIsOpen(false);
    setSentTo(null);
  };
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setIsOpen(true)}>
        {t("changePhone")}
      </Button>
      {isOpen && !sentTo ? <NewPhoneDialog onSent={setSentTo} onClose={close} /> : null}
      {isOpen && sentTo ? <CodeDialog phone={sentTo} onClose={close} /> : null}
    </>
  );
}
