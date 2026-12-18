"use client";

import { ListPlusIcon, PlusIcon, UserPlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import type { EventTask } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { settingName, useEmployeesQuery, useSettingsQuery } from "@/shared/data/company";
import { Person } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList } from "@/shared/ui/item-list";
import { PageColumns } from "@/shared/ui/page-columns";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { StackedBar } from "@/shared/ui/stacked-bar";
import { todayIso, formatDate } from "@/shared/utils/format";

import { useMembersQuery, usePhasesQuery, useSetTaskStatus, useTasksQuery } from "../api/queries";
import { useEvent } from "../components/event-layout";
import { MemberDialog, PhaseDialog, TaskDialog } from "../components/task-dialogs";
import { isTaskLate, TaskRow } from "../components/task-row";

/** Phases of the preparation, the tasks in each and the team. */
export function EventPhasesPage() {
  const t = useTranslations("events");
  const { event, timing, now } = useEvent();
  const canEdit = usePermission("event:update") && timing !== "done";
  const phasesQuery = usePhasesQuery(event.id);
  const tasksQuery = useTasksQuery(event.id);
  const members = useMembersQuery(event.id);
  const employees = useEmployeesQuery();
  const settings = useSettingsQuery();
  const setStatus = useSetTaskStatus(event.id);

  const phases = [...(phasesQuery.data ?? [])].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const tasks = tasksQuery.data ?? [];
  const nameOf = (id: number | null) => employees.data?.find((person) => person.id === id)?.fullName ?? "";
  const count = (status: string) => tasks.filter((task) => task.status === status).length;
  const lateCount = tasks.filter((task) => isTaskLate(task, now)).length;
  const today = todayIso();

  const groups = [
    ...phases.map((phase) => ({ phase, list: tasks.filter((task) => task.phaseId === phase.id) })),
    { phase: null, list: tasks.filter((task) => !phases.some((phase) => phase.id === task.phaseId)) },
  ].filter(({ phase, list }) => phase || list.length);

  const byDue = (a: EventTask, b: EventTask) =>
    Number(a.status === "DONE") - Number(b.status === "DONE") || (a.dueAt ?? "~").localeCompare(b.dueAt ?? "~");

  const addPhase = canEdit ? (
    <PhaseDialog
      event={event}
      nextOrder={Math.max(0, ...phases.map((phase) => phase.sortOrder ?? 0)) + 1}
      trigger={
        <Button variant="outline">
          <ListPlusIcon aria-hidden="true" />
          {t("phaseAdd")}
        </Button>
      }
    />
  ) : null;
  const addTask = (phaseId = "", small = false) =>
    canEdit ? (
      <TaskDialog
        event={event}
        phases={phases}
        phaseId={phaseId}
        trigger={
          <Button size={small ? "sm" : "default"} variant={small ? "outline" : "default"}>
            <PlusIcon aria-hidden="true" />
            {t("taskAdd")}
          </Button>
        }
      />
    ) : null;

  return (
    <PageColumns
      aside={
        <Panel>
          <PanelHeader
            title={t("team")}
            count={members.data?.length}
            actions={
              canEdit ? (
                <MemberDialog
                  event={event}
                  taken={(members.data ?? []).flatMap((member) => member.employeeId ?? [])}
                  trigger={
                    <Button size="sm" variant="outline">
                      <UserPlusIcon aria-hidden="true" />
                      {t("add")}
                    </Button>
                  }
                />
              ) : undefined
            }
          />
          <QueryState query={members}>
            {(list) =>
              list.length ? (
                <ul className="divide-y">
                  {list.map((member) => (
                    <li key={member.id} className="px-4.5 py-2.5">
                      <Person
                        name={nameOf(member.employeeId) || t("accountNumber", { id: member.userId ?? "" })}
                        detail={settingName(settings.data, member.roleId) || undefined}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title={t("noTeam")} description={t("noTeamHint")} />
              )
            }
          </QueryState>
        </Panel>
      }
    >
      <Panel>
        <PanelHeader
          title={t("progress")}
          badges={lateCount ? <Badge variant="destructive">{t("lateCount", { count: lateCount })}</Badge> : undefined}
          actions={
            <>
              {addPhase}
              {groups.length ? addTask() : null}
            </>
          }
        />
        {tasks.length ? (
          <div className="px-4.5 py-4">
            <StackedBar
              label={t("progress")}
              segments={[
                { label: t("taskDone"), value: count("DONE"), tone: "done" },
                { label: t("taskDoing"), value: count("DOING"), tone: "doing" },
                { label: t("taskTodo"), value: count("TODO"), tone: "todo" },
              ]}
            />
          </div>
        ) : null}
      </Panel>
      <QueryState<unknown> query={phasesQuery.error ? phasesQuery : tasksQuery} rows={5}>
        {() =>
          groups.length ? (
            groups.map(({ phase, list }) => {
              const isCurrent = Boolean(
                phase?.startDate && phase.startDate <= today && (phase.endDate ?? "9999") >= today,
              );
              return (
                <Panel key={phase?.id ?? "none"} accent={isCurrent}>
                  <PanelHeader
                    title={phase?.name ?? t("phaseNone")}
                    count={list.length}
                    description={
                      phase?.startDate || phase?.endDate
                        ? [phase.startDate, phase.endDate].filter(Boolean).map(formatDate).join(" – ")
                        : undefined
                    }
                    badges={isCurrent ? <Badge variant="live">{t("phaseCurrent")}</Badge> : undefined}
                    actions={addTask(phase ? String(phase.id) : "", true)}
                  />
                  {list.length ? (
                    <ItemList>
                      {[...list].sort(byDue).map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          assignee={nameOf(task.assigneeId)}
                          now={now}
                          disabled={setStatus.variables?.taskId === task.id}
                          onStatusChange={(status) =>
                            void setStatus.run({ taskId: task.id, status }, t("taskUpdated")).catch(() => undefined)
                          }
                        />
                      ))}
                    </ItemList>
                  ) : (
                    <p className="px-4.5 py-4 text-muted-foreground">{t("noTasksInPhase")}</p>
                  )}
                </Panel>
              );
            })
          ) : (
            <Panel>
              <EmptyState title={t("noPhases")} description={t("noPhasesHint")} action={addTask()} />
            </Panel>
          )
        }
      </QueryState>
    </PageColumns>
  );
}
