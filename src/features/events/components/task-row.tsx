"use client";

import { CheckIcon, CircleDashedIcon, CircleIcon, TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import type { EventTask } from "@/shared/api/contract";
import { TASK_STATUSES, type TaskStatus } from "@/shared/api/enums";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { Badge } from "@/shared/ui/badge";
import { ItemRow, ToneIcon } from "@/shared/ui/item-list";
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select";
import { formatDateTime } from "@/shared/utils/format";

export const isTaskLate = (task: EventTask, now: number) =>
  task.status !== "DONE" && task.dueAt !== null && Date.parse(task.dueAt) < now;

/** One task with who does it, until when, and its status to change in place. */
export function TaskRow({
  task,
  assignee,
  now,
  disabled,
  onStatusChange,
}: {
  task: EventTask;
  assignee: string;
  now: number;
  disabled: boolean;
  onStatusChange: (status: TaskStatus) => void;
}) {
  const t = useTranslations("events");
  const statusLabel = useEnumLabel("taskStatus");
  const late = isTaskLate(task, now);
  return (
    <ItemRow
      media={
        <ToneIcon tone={late ? "destructive" : task.status === "DONE" ? "primary" : "muted"}>
          {late ? (
            <TriangleAlertIcon />
          ) : task.status === "DONE" ? (
            <CheckIcon />
          ) : task.status === "DOING" ? (
            <CircleDashedIcon />
          ) : (
            <CircleIcon />
          )}
        </ToneIcon>
      }
      title={task.title}
      detail={[assignee || t("unassigned"), task.dueAt && t("dueOn", { time: formatDateTime(task.dueAt) })]
        .filter(Boolean)
        .join(" · ")}
      trailing={
        <>
          {late ? <Badge variant="destructive">{t("late")}</Badge> : null}
          <NativeSelect
            size="sm"
            value={task.status ?? "TODO"}
            aria-label={t("statusOf", { name: task.title })}
            disabled={disabled}
            onChange={(event) => onStatusChange(event.target.value as TaskStatus)}
          >
            {TASK_STATUSES.map((status) => (
              <NativeSelectOption key={status} value={status}>
                {statusLabel(status)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </>
      }
    />
  );
}
