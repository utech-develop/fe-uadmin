"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { EventPhase, EventTask, TravelEvent } from "@/shared/api/contract";
import { settingName, settingsOf, useEmployeesQuery, useSchedulesQuery, useSettingsQuery } from "@/shared/data/company";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Callout } from "@/shared/ui/callout";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { NumberField, SearchSelectField, SelectField, TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { dayKey, formatDate } from "@/shared/utils/format";

import { useAddMember, useAddPhase, useAddTask } from "../api/queries";
import {
  createMemberSchema,
  createPhaseSchema,
  createTaskSchema,
  PHASE_DEFAULTS,
  TASK_DEFAULTS,
  type MemberInput,
  type PhaseInput,
  type TaskInput,
} from "../types/events";

export function PhaseDialog({
  event,
  trigger,
  nextOrder,
}: {
  event: TravelEvent;
  trigger: ReactNode;
  nextOrder: number;
}) {
  const t = useTranslations("events");
  const tv = useTranslations("validation");
  const [open, setOpen] = useState(false);
  const add = useAddPhase(event.id);
  const schema = useMemo(() => createPhaseSchema(tv), [tv]);
  const form = useForm<PhaseInput>({ resolver: zodResolver(schema), defaultValues: PHASE_DEFAULTS });
  const onSubmit = useFormSubmit(form, async (values) => {
    await add.mutate({ values, sortOrder: nextOrder });
    toast.success(t("phaseAdded"));
    setOpen(false);
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(PHASE_DEFAULTS);
        setOpen(next);
      }}
      trigger={trigger}
      title={t("phaseAdd")}
      description={t("phaseAddHint")}
      submitLabel={t("phaseAdd")}
      isPending={add.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <TextField
          control={form.control}
          name="name"
          label={t("phaseName")}
          placeholder={t("phaseNamePlaceholder")}
          maxLength={200}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={form.control} name="startDate" label={t("startDate")} type="date" />
          <TextField control={form.control} name="endDate" label={t("endDate")} type="date" />
        </div>
        <TextareaField control={form.control} name="description" label={t("note")} rows={3} maxLength={2000} />
      </FieldGroup>
    </FormDialog>
  );
}

/** Days a person already has something in their schedule on the due date, so the clash shows before saving. */
function useBusyNote(assigneeId: string, dueAt: string) {
  const t = useTranslations("events");
  const month = dueAt.slice(0, 7) || dayKey(new Date()).slice(0, 7);
  const schedules = useSchedulesQuery(month);
  if (!assigneeId || !dueAt) return null;
  const day = dueAt.slice(0, 10);
  const busy = schedules.data?.filter(
    (item) =>
      String(item.employeeId) === assigneeId &&
      item.startAt !== null &&
      item.endAt !== null &&
      dayKey(item.startAt) <= day &&
      dayKey(item.endAt) >= day,
  );
  if (!busy?.length) return null;
  const names = busy.map((item) => item.eventName ?? item.title).join(", ");
  return t("busyOn", { date: formatDate(day), names });
}

export function TaskDialog({
  event,
  phases,
  phaseId = "",
  trigger,
  onCreated,
}: {
  event: TravelEvent;
  phases: EventPhase[];
  phaseId?: string;
  trigger: ReactNode;
  onCreated?: (task: EventTask) => void;
}) {
  const t = useTranslations("events");
  const tv = useTranslations("validation");
  const [open, setOpen] = useState(false);
  const employees = useEmployeesQuery();
  const add = useAddTask(event.id);
  const schema = useMemo(() => createTaskSchema(tv), [tv]);
  const defaults = { ...TASK_DEFAULTS, phaseId };
  const form = useForm<TaskInput>({ resolver: zodResolver(schema), defaultValues: defaults });
  const [assigneeId, dueAt] = useWatch({ control: form.control, name: ["assigneeId", "dueAt"] });
  const busyNote = useBusyNote(assigneeId, dueAt);
  const onSubmit = useFormSubmit(form, async (values) => {
    const task = await add.mutate(values);
    toast.success(t("taskAdded"));
    onCreated?.(task);
    setOpen(false);
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(defaults);
        setOpen(next);
      }}
      trigger={trigger}
      title={t("taskAdd")}
      submitLabel={t("taskAdd")}
      isPending={add.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <TextField control={form.control} name="title" label={t("taskTitle")} maxLength={250} required />
        <SearchSelectField
          control={form.control}
          name="phaseId"
          label={t("phase")}
          placeholder={t("phaseNone")}
          options={phases.map((phase) => ({ value: String(phase.id), label: phase.name }))}
        />
        <SearchSelectField
          control={form.control}
          name="assigneeId"
          label={t("assignee")}
          placeholder={t("unassigned")}
          options={(employees.data ?? [])
            .filter((person) => person.status === "ACTIVE")
            .map((person) => ({ value: String(person.id), label: `${person.fullName} · ${person.code}` }))}
        />
        <TextField
          control={form.control}
          name="dueAt"
          label={t("dueAt")}
          type="datetime-local"
          className="sm:max-w-64"
        />
        {busyNote ? (
          <Callout tone="warning" role="status" title={t("busyTitle")}>
            {busyNote}
          </Callout>
        ) : null}
        <TextareaField control={form.control} name="description" label={t("note")} rows={3} maxLength={2000} />
      </FieldGroup>
    </FormDialog>
  );
}

/** Puts an employee in the team of the event with a role such as "Trưởng đoàn". */
export function MemberDialog({ event, trigger, taken }: { event: TravelEvent; trigger: ReactNode; taken: number[] }) {
  const t = useTranslations("events");
  const tv = useTranslations("validation");
  const [open, setOpen] = useState(false);
  const employees = useEmployeesQuery();
  const settings = useSettingsQuery();
  const add = useAddMember(event.id);
  const schema = useMemo(() => createMemberSchema(tv), [tv]);
  const defaults: MemberInput = { employeeId: "", roleId: "", userId: undefined as unknown as number };
  const form = useForm<MemberInput>({ resolver: zodResolver(schema), defaultValues: defaults });
  const onSubmit = useFormSubmit(form, async (values) => {
    await add.mutate(values);
    toast.success(t("memberAdded"));
    setOpen(false);
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(defaults);
        setOpen(next);
      }}
      trigger={trigger}
      title={t("memberAdd")}
      submitLabel={t("memberAdd")}
      isPending={add.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <SearchSelectField
          control={form.control}
          name="employeeId"
          label={t("employee")}
          placeholder={t("chooseEmployee")}
          required
          options={(employees.data ?? [])
            .filter((person) => person.status === "ACTIVE" && !taken.includes(person.id))
            .map((person) => ({
              value: String(person.id),
              label: [person.fullName, settingName(settings.data, person.positionId)].filter(Boolean).join(" · "),
            }))}
        />
        <SelectField
          control={form.control}
          name="roleId"
          label={t("eventRole")}
          placeholder={t("choose")}
          options={settingsOf(settings.data, "EVENT_ROLE").map((role) => ({
            value: String(role.id),
            label: role.name,
          }))}
        />
        <NumberField
          control={form.control}
          name="userId"
          label={t("userId")}
          description={t("userIdHint")}
          min={1}
          required
        />
      </FieldGroup>
    </FormDialog>
  );
}
