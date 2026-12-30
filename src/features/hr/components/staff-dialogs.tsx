"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CopyIcon, DownloadIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { Employee } from "@/shared/api/contract";
import { EMPLOYEE_ROLES, EMPLOYEE_STATUSES, isOneOf } from "@/shared/api/enums";
import { settingsOf, useCompanyQuery, useEmployeesQuery, useSettingsQuery } from "@/shared/data/company";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { SearchSelectField, SelectField, TextField } from "@/shared/ui/form/form-fields";
import { ImportDialog, type ImportRow } from "@/shared/ui/form/import-dialog";
import { maskPhone } from "@/shared/utils/format";
import { toInviteCode } from "@/shared/utils/invite-code";
import { buildXlsx, downloadXlsx } from "@/shared/utils/xlsx";

import { useChangeEmployee, useImportEmployees, useInviteEmployee } from "../api/queries";
import {
  createEmployeeSchema,
  createInviteSchema,
  INVITE_DEFAULTS,
  MAX_IMPORT_ROWS,
  type EmployeeInput,
  type InviteInput,
} from "../types/hr";
import { STAFF_TEMPLATE, toBackendSheet, toInvites } from "./staff-sheet";

/** Somebody who was just invited, with the code they activate their account with. */
export type Invited = { name: string; token: string };

function useSelectOptions() {
  const roleLabel = useEnumLabel("employeeRole");
  const settings = useSettingsQuery();
  const options = (kind: "DEPARTMENT" | "POSITION") =>
    settingsOf(settings.data, kind).map((item) => ({ value: String(item.id), label: item.name }));
  return {
    roles: EMPLOYEE_ROLES.map((value) => ({ value, label: roleLabel(value) })),
    departments: options("DEPARTMENT"),
    positions: options("POSITION"),
  };
}

export function InviteDialog({
  open,
  onOpenChange,
  trigger,
  onInvited,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
  onInvited: (people: Invited[]) => void;
}) {
  const t = useTranslations("staff");
  const tv = useTranslations("validation");
  const tCommon = useTranslations("common");
  const { roles, departments, positions } = useSelectOptions();
  const employees = useEmployeesQuery();
  const invite = useInviteEmployee();
  const schema = useMemo(() => createInviteSchema(tv), [tv]);
  const form = useForm<InviteInput>({ resolver: zodResolver(schema), defaultValues: INVITE_DEFAULTS });
  const onSubmit = useFormSubmit(form, async (values) => {
    const staff = employees.data ?? [];
    const known = staff.find((item) => item.phone === values.phone);
    // The backend renews the invitation of somebody who has not accepted yet or who left.
    const isPhoneTaken = known !== undefined && known.status !== "INVITED" && known.status !== "LEFT";
    const isCodeTaken = staff.some((item) => item.code === values.code && item !== known);
    if (isPhoneTaken) form.setError("phone", { message: t("importDuplicatePhone") }, { shouldFocus: true });
    if (isCodeTaken) form.setError("code", { message: t("importDuplicateCode", { code: values.code }) });
    if (isPhoneTaken || isCodeTaken) return;
    const { token } = await invite.mutate(values);
    onOpenChange(false);
    if (token) onInvited([{ name: values.fullName, token }]);
    else toast.success(t("invited", { name: values.fullName }));
  });
  const { control } = form;
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(INVITE_DEFAULTS);
        onOpenChange(next);
      }}
      trigger={trigger}
      title={t("invite")}
      description={t("inviteHint")}
      submitLabel={t("inviteSubmit")}
      isPending={invite.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <TextField control={control} name="fullName" label={t("fullName")} maxLength={150} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={control} name="phone" label={t("phone")} type="tel" maxLength={10} required />
          <TextField control={control} name="email" label={t("email")} type="email" maxLength={200} />
          <TextField control={control} name="code" label={t("code")} placeholder="NV101" maxLength={30} required />
          <SelectField control={control} name="role" label={t("role")} options={roles} required />
          <SearchSelectField
            control={control}
            name="departmentId"
            label={t("department")}
            placeholder={tCommon("notSet")}
            options={departments}
          />
          <SearchSelectField
            control={control}
            name="positionId"
            label={t("position")}
            placeholder={tCommon("notSet")}
            options={positions}
          />
        </div>
      </FieldGroup>
    </FormDialog>
  );
}

/** Role, status, department and position. The owner's account is not changed here. */
export function EmployeeDialog({
  employee,
  open,
  onOpenChange,
}: {
  employee: Employee;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("staff");
  const tCommon = useTranslations("common");
  const statusLabel = useEnumLabel("employeeStatus");
  const { roles, departments, positions } = useSelectOptions();
  const change = useChangeEmployee();
  const form = useForm<EmployeeInput>({
    resolver: zodResolver(createEmployeeSchema()),
    values: {
      role: isOneOf(EMPLOYEE_ROLES, employee.accessRole) ? employee.accessRole : "GUIDE",
      status: isOneOf(EMPLOYEE_STATUSES, employee.status) ? employee.status : "ACTIVE",
      departmentId: String(employee.departmentId ?? ""),
      positionId: String(employee.positionId ?? ""),
    },
  });
  // The backend changes neither somebody who has not accepted yet nor somebody who left.
  const isFixed = employee.status === "INVITED" || employee.status === "LEFT";
  const status = useWatch({ control: form.control, name: "status" });
  const onSubmit = useFormSubmit(form, async (values) => {
    await change.mutate({ id: employee.id, values });
    toast.success(tCommon("saved"));
    onOpenChange(false);
  });
  const { control } = form;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("change")}
      description={employee.fullName}
      submitLabel={tCommon("save")}
      isPending={change.isPending}
      submitDisabled={isFixed}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField control={control} name="role" label={t("role")} options={roles} required />
          <SelectField
            control={control}
            name="status"
            label={t("status")}
            options={EMPLOYEE_STATUSES.map((value) => ({ value, label: statusLabel(value) }))}
            required
          />
          <SearchSelectField
            control={control}
            name="departmentId"
            label={t("department")}
            placeholder={tCommon("notSet")}
            options={departments}
          />
          <SearchSelectField
            control={control}
            name="positionId"
            label={t("position")}
            placeholder={tCommon("notSet")}
            options={positions}
          />
        </div>
        {isFixed ? (
          <Callout tone="warning">{t(employee.status === "LEFT" ? "leftHint" : "notAcceptedHint")}</Callout>
        ) : status === "ACTIVE" ? null : (
          <Callout tone={status === "ON_LEAVE" ? "info" : "warning"}>{t(`statusHint_${status}`)}</Callout>
        )}
      </FieldGroup>
    </FormDialog>
  );
}

export function StaffImportDialog({
  trigger,
  onInvited,
}: {
  trigger: ReactNode;
  onInvited: (people: Invited[]) => void;
}) {
  const t = useTranslations("staff");
  const tv = useTranslations("validation");
  const roleLabel = useEnumLabel("employeeRole");
  const errorMessage = useApiErrorMessage();
  const employees = useEmployeesQuery();
  const importEmployees = useImportEmployees();
  const schema = useMemo(() => createInviteSchema(tv), [tv]);

  function check(rows: string[][]): ImportRow<InviteInput>[] | string {
    const people = toInvites(rows);
    if (!people) return t("importNoColumn");
    if (people.length > MAX_IMPORT_ROWS) return t("importTooMany", { max: MAX_IMPORT_ROWS });
    const codes = new Set(employees.data?.map((item) => item.code));
    const phones = new Set(employees.data?.map((item) => item.phone));
    return people.map(({ row, input }) => {
      const base = { row, name: input.fullName };
      const checked = schema.safeParse(input);
      if (!checked.success) {
        const issue = checked.error.issues[0];
        return { ...base, problem: issue.path[0] === "role" ? t("importBadRole") : issue.message };
      }
      if (codes.has(input.code)) return { ...base, problem: t("importDuplicateCode", { code: input.code }) };
      if (phones.has(input.phone)) return { ...base, problem: t("importDuplicatePhone") };
      codes.add(input.code);
      phones.add(input.phone);
      return {
        ...base,
        detail: [input.code, maskPhone(input.phone), roleLabel(input.role)].join(" · "),
        value: checked.data,
      };
    });
  }

  /** The backend takes the whole file or nothing. */
  async function send(people: InviteInput[]) {
    try {
      const file = new File([buildXlsx(toBackendSheet(people))], "staff.xlsx", {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const invitations = await importEmployees.mutate(file);
      onInvited(invitations.map((item, index) => ({ name: people[index]?.fullName ?? "", token: item.token ?? "" })));
      return [];
    } catch (error) {
      toast.error(errorMessage(error));
      return people.map((person) => person.fullName);
    }
  }

  return (
    <ImportDialog
      trigger={trigger}
      title={t("importTitle")}
      description={t("importHint")}
      limits={t("importLimits", { max: MAX_IMPORT_ROWS })}
      template={{ name: t("importTemplateName"), rows: STAFF_TEMPLATE }}
      check={check}
      onImport={send}
    />
  );
}

/** Shown once after inviting: the codes cannot be read again later. */
export function InvitationCodesDialog({ people: invited, onClose }: { people: Invited[]; onClose: () => void }) {
  const t = useTranslations("staff");
  const tCommon = useTranslations("common");
  const { data: company } = useCompanyQuery();
  const people = company
    ? invited.map((person) => ({ name: person.name, token: toInviteCode(company.id, person.token) }))
    : [];
  return (
    <Dialog open={people.length > 0} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("codesTitle", { count: people.length })}</DialogTitle>
          <DialogDescription>{t("codesHint")}</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <ul className="max-h-80 divide-y overflow-y-auto rounded-md border">
            {people.map((person) => (
              <li key={person.token} className="flex items-center gap-3 px-3.5 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{person.name}</p>
                  <p className="font-mono text-[13px] break-all text-muted-foreground">{person.token}</p>
                </div>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={t("copyCode", { name: person.name })}
                  onClick={() =>
                    void navigator.clipboard.writeText(person.token).then(() => toast.success(tCommon("copied")))
                  }
                >
                  <CopyIcon aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        </DialogBody>
        <DialogFooter>
          {people.length > 1 ? (
            <Button
              variant="outline"
              onClick={() =>
                downloadXlsx(t("codesFile"), [
                  [t("fullName"), t("inviteCode")],
                  ...people.map((person) => [person.name, person.token]),
                ])
              }
            >
              <DownloadIcon aria-hidden="true" />
              {t("codesDownload")}
            </Button>
          ) : null}
          <Button onClick={onClose}>{tCommon("close")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
