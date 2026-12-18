"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import type { WorkPolicy } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { FieldError, FieldGroup, FieldTitle } from "@/shared/ui/field";
import { NumberField, TextField } from "@/shared/ui/form/form-fields";
import { PickCards } from "@/shared/ui/option-card";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";

import { usePolicyQuery, useSavePolicy } from "../api/queries";
import { createPolicySchema, type PolicyInput } from "../types/hr";

/** Monday first, as the backend numbers them. */
const WEEK = [1, 2, 3, 4, 5, 6, 7];

function PolicyForm({ policy }: { policy: WorkPolicy }) {
  const t = useTranslations("attendance");
  const tv = useTranslations("validation");
  const tCommon = useTranslations("common");
  const canManage = usePermission("attendance:manage");
  const save = useSavePolicy();
  const schema = useMemo(() => createPolicySchema(tv), [tv]);
  const form = useForm<PolicyInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      workStart: policy.workStart?.slice(0, 5) ?? "",
      workEnd: policy.workEnd?.slice(0, 5) ?? "",
      breakMinutes: policy.breakMinutes ?? 0,
      lateGraceMinutes: policy.lateGraceMinutes ?? 0,
      workdays: (policy.workdays ?? "").split(",").filter(Boolean),
      tourDayUnits: policy.tourDayUnits ?? 1,
    },
  });
  const { isDirty, isSubmitting } = form.formState;
  useUnsavedChanges(isDirty && !isSubmitting, t("policyLeave"));
  const onSubmit = useFormSubmit(form, async (input) => {
    await save.mutate(input);
    form.reset(input);
    toast.success(tCommon("saved"));
  });
  const { control } = form;
  return (
    <form onSubmit={onSubmit} noValidate>
      <fieldset disabled={!canManage} className="contents">
        <PanelBody>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2 columns:grid-cols-4">
              <TextField control={control} name="workStart" label={t("workStart")} type="time" required />
              <TextField control={control} name="workEnd" label={t("workEnd")} type="time" required />
              <NumberField
                control={control}
                name="breakMinutes"
                label={t("breakMinutes")}
                min={0}
                max={720}
                step={5}
                required
              />
              <NumberField
                control={control}
                name="lateGraceMinutes"
                label={t("lateGraceMinutes")}
                min={0}
                max={180}
                required
              />
            </div>
            <Controller
              control={control}
              name="workdays"
              render={({ field, fieldState }) => (
                <div className="flex flex-col gap-2">
                  <FieldTitle>{t("workdays")}</FieldTitle>
                  <PickCards
                    label={t("workdays")}
                    className="grid-cols-2 sm:grid-cols-4 columns:grid-cols-7"
                    options={WEEK.map((day) => ({
                      value: String(day),
                      title: tCommon(`weekday_${day % 7}` as "weekday_0"),
                    }))}
                    value={field.value}
                    onValueChange={field.onChange}
                  />
                  <FieldError errors={[fieldState.error]} />
                </div>
              )}
            />
            <NumberField
              control={control}
              name="tourDayUnits"
              label={t("tourDayUnits")}
              description={t("tourDayUnitsHint")}
              min={0.1}
              step={0.1}
              className="sm:max-w-80"
              required
            />
          </FieldGroup>
        </PanelBody>
      </fieldset>
      {canManage ? (
        <PanelFooter className="justify-end">
          <Button type="submit" disabled={!isDirty || isSubmitting}>
            {isSubmitting ? <Loader2Icon aria-hidden="true" className="animate-spin" /> : null}
            {tCommon("save")}
          </Button>
        </PanelFooter>
      ) : null}
    </form>
  );
}

export function PolicyPanel() {
  const t = useTranslations("attendance");
  const query = usePolicyQuery();
  return (
    <Panel>
      <PanelHeader title={t("policyTitle")} description={t("policyHint")} />
      <QueryState query={query} rows={4}>
        {(policy) => <PolicyForm policy={policy} />}
      </QueryState>
    </Panel>
  );
}
