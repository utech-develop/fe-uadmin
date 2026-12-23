"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { EMPLOYEE_ROLES, SYSTEM_ACCOUNT_TYPES } from "@/shared/api/enums";
import { useAdminOrganizationsQuery } from "@/shared/data/system";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { FieldGroup, FieldLabel } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { CheckboxField, SearchSelectField, SelectField, TextField } from "@/shared/ui/form/form-fields";
import { OptionCards } from "@/shared/ui/option-card";

import { useAddAccount } from "../api/queries";
import { ACCOUNT_DEFAULTS, createAccountSchema, type AccountInput } from "../types/system";

/** Adds an account of any type and opens its page. */
export function AddAccountDialog() {
  const t = useTranslations("system.newAccount");
  const tv = useTranslations("validation");
  const typeLabel = useEnumLabel("systemAccountType");
  const roleLabel = useEnumLabel("employeeRole");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const organizations = useAdminOrganizationsQuery(open);
  const add = useAddAccount();
  const schema = useMemo(() => createAccountSchema(tv), [tv]);
  const form = useForm<AccountInput>({ resolver: zodResolver(schema), defaultValues: ACCOUNT_DEFAULTS });
  const accountType = useWatch({ control: form.control, name: "accountType" });
  const changeOpen = (next: boolean) => {
    if (next) form.reset(ACCOUNT_DEFAULTS);
    setOpen(next);
  };
  const onSubmit = useFormSubmit(form, async (values) => {
    const { id } = await add.mutate(values);
    toast.success(t("added", { name: values.fullName }));
    setOpen(false);
    router.push(`/admin/accounts/${id}`);
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={changeOpen}
      trigger={
        <Button>
          <PlusIcon aria-hidden="true" />
          {t("title")}
        </Button>
      }
      title={t("title")}
      submitLabel={t("submit")}
      isPending={add.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <TextField
          control={form.control}
          name="fullName"
          label={t("fullName")}
          autoComplete="off"
          maxLength={100}
          required
        />
        <TextField
          control={form.control}
          name="phone"
          type="tel"
          label={t("phone")}
          description={t("phoneHint")}
          autoComplete="off"
          required
        />
        <Controller
          control={form.control}
          name="accountType"
          render={({ field }) => (
            <div className="flex flex-col gap-2">
              <FieldLabel asChild>
                <span>{t("type")}</span>
              </FieldLabel>
              <OptionCards
                label={t("type")}
                options={SYSTEM_ACCOUNT_TYPES.map((value) => ({
                  value,
                  title: typeLabel(value),
                  detail: t(`typeHint_${value}`),
                }))}
                value={field.value}
                onValueChange={field.onChange}
                className="grid-cols-1"
              />
            </div>
          )}
        />
        {accountType === "ORG" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <SearchSelectField
              control={form.control}
              name="companyId"
              label={t("organization")}
              placeholder={t("pickOrganization")}
              options={(organizations.data ?? [])
                .filter((item) => item.status !== "LOCKED")
                .map((item) => ({ value: String(item.id), label: item.name }))}
              required
            />
            <SelectField
              control={form.control}
              name="orgRole"
              label={t("role")}
              options={EMPLOYEE_ROLES.map((value) => ({ value, label: roleLabel(value) }))}
              required
            />
          </div>
        ) : null}
        <CheckboxField control={form.control} name="sendInvitation" label={t("sendInvitation")} />
      </FieldGroup>
    </FormDialog>
  );
}
