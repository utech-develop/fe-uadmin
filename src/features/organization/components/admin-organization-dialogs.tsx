"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LockIcon, LockOpenIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { AdminOrganization } from "@/shared/api/contract";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { NumberField, TextField } from "@/shared/ui/form/form-fields";
import { ReasonDialog } from "@/shared/ui/form/reason-dialog";

import { useAddOrganization, useSetOrganizationStatus, useSetSmsQuota } from "../api/queries";
import {
  createOrganizationSchema,
  createQuotaSchema,
  ORGANIZATION_DEFAULTS,
  type OrganizationInput,
  type QuotaInput,
} from "../types/organization";

/** Adds a company that needs no review, and opens its page. */
export function AddOrganizationDialog() {
  const t = useTranslations("adminCompany");
  const tv = useTranslations("validation");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const add = useAddOrganization();
  const schema = useMemo(() => createOrganizationSchema(tv), [tv]);
  const form = useForm<OrganizationInput>({ resolver: zodResolver(schema), defaultValues: ORGANIZATION_DEFAULTS });
  const changeOpen = (next: boolean) => {
    if (next) form.reset(ORGANIZATION_DEFAULTS);
    setOpen(next);
  };
  const onSubmit = useFormSubmit(form, async (values) => {
    const { id } = await add.mutate(values);
    toast.success(t("added", { name: values.name }));
    setOpen(false);
    router.push(`/admin/organizations/${id}`);
  });
  const { control } = form;
  return (
    <FormDialog
      open={open}
      onOpenChange={changeOpen}
      trigger={
        <Button>
          <PlusIcon aria-hidden="true" />
          {t("add")}
        </Button>
      }
      title={t("add")}
      description={t("addHint")}
      submitLabel={t("add")}
      isPending={add.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <TextField control={control} name="name" label={t("name")} autoComplete="off" maxLength={200} required />
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <TextField control={control} name="taxCode" label={t("taxCodeLabel")} autoComplete="off" required />
          <TextField control={control} name="email" type="email" label={t("email")} autoComplete="off" />
        </div>
        <TextField control={control} name="address" label={t("address")} autoComplete="off" maxLength={300} />
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <TextField control={control} name="ownerName" label={t("ownerName")} autoComplete="off" required />
          <TextField
            control={control}
            name="ownerPhone"
            type="tel"
            label={t("ownerPhone")}
            autoComplete="off"
            required
          />
        </div>
      </FieldGroup>
    </FormDialog>
  );
}

/** Stops every member of a company from signing in, or lets them in again. */
export function LockOrganizationButton({ organization }: { organization: AdminOrganization }) {
  const t = useTranslations("adminCompany");
  const setStatus = useSetOrganizationStatus(organization.id);
  const [isLocking, setIsLocking] = useState(false);
  const { name } = organization;
  if (organization.status === "LOCKED") {
    return (
      <ConfirmDialog
        trigger={
          <Button>
            <LockOpenIcon aria-hidden="true" />
            {t("unlock")}
          </Button>
        }
        title={t("unlockTitle", { name })}
        description={t("unlockHint")}
        confirmLabel={t("unlock")}
        onConfirm={() => setStatus.run({ status: "ACTIVE" }, t("unlocked", { name }))}
      />
    );
  }
  return (
    <ReasonDialog
      open={isLocking}
      onOpenChange={setIsLocking}
      trigger={
        <Button variant="destructive">
          <LockIcon aria-hidden="true" />
          {t("lock")}
        </Button>
      }
      title={t("lockTitle", { name })}
      description={t("lockHint")}
      label={t("lockReason")}
      submitLabel={t("lock")}
      isPending={setStatus.isPending}
      onSubmit={(reason) => setStatus.run({ status: "LOCKED", reason }, t("locked", { name }))}
    />
  );
}

export function SmsQuotaDialog({ organization }: { organization: AdminOrganization }) {
  const t = useTranslations("adminCompany");
  const tv = useTranslations("validation");
  const tCommon = useTranslations("common");
  const [open, setOpen] = useState(false);
  const save = useSetSmsQuota(organization.id);
  const schema = useMemo(() => createQuotaSchema(tv), [tv]);
  const form = useForm<QuotaInput>({
    resolver: zodResolver(schema),
    defaultValues: { smsQuota: organization.smsQuota },
  });
  const changeOpen = (next: boolean) => {
    if (next) form.reset({ smsQuota: organization.smsQuota });
    setOpen(next);
  };
  const onSubmit = useFormSubmit(form, async ({ smsQuota }) => {
    await save.mutate(smsQuota);
    toast.success(t("quotaSaved", { name: organization.name }));
    setOpen(false);
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={changeOpen}
      trigger={
        <Button size="sm" variant="outline">
          {t("changeQuota")}
        </Button>
      }
      title={t("quotaTitle", { name: organization.name })}
      submitLabel={tCommon("save")}
      isPending={save.isPending}
      onSubmit={onSubmit}
      size="sm"
    >
      <NumberField control={form.control} name="smsQuota" label={t("quotaLabel")} min={0} required />
    </FormDialog>
  );
}
