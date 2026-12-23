"use client";

import { LayoutListIcon, ListPlusIcon, PlusIcon, UserPlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import type { EventTask } from "@/shared/api/contract";
import { useCurrentUser, usePermission } from "@/shared/auth/use-permission";
import { settingName, useEmployeesQuery, useSettingsQuery } from "@/shared/data/company";
import { Person } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList } from "@/shared/ui/item-list";
import { PageColumns } from "@/shared/ui/page-columns";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StackedBar } from "@/shared/ui/stacked-bar";
import { addDays, dayKey, formatDate, todayIso } from "@/shared/utils/format";

import { useAddPhase, useMembersQuery, usePhasesQuery, useSetTaskStatus, useTasksQuery } from "../api/queries";
import { useEvent } from "../components/event-layout";
import { MemberDialog, PhaseDialog, TaskDialog } from "../components/task-dialogs";
import { isTaskLate, TaskRow } from "../components/task-row";

const FILTERS = ["all", "me", "unassigned", "late"] as const;
type Filter = (typeof FILTERS)[number];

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
  const createPhase = useAddPhase(event.id);
  const { user } = useCurrentUser();
  const [filter, setFilter] = useState<Filter>("all");

  const phases = [...(phasesQuery.data ?? [])].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const tasks = tasksQuery.data ?? [];
  const nameOf = (id: number | null) => employees.data?.find((person) => person.id === id)?.fullName ?? "";
  const count = (status: string) => tasks.filter((task) => task.status === status).length;
  const lateCount = tasks.filter((task) => isTaskLate(task, now)).length;
  const today = todayIso();

  // The session does not carry the employee id; the e-mail is what both records share.
  const email = user?.email?.toLowerCase();
  const me = email ? employees.data?.find((person) => person.email?.toLowerCase() === email) : undefined;
  const passes = (task: EventTask, by: Filter) =>
    by === "all" ||
    (by === "me" && me !== undefined && task.assigneeId === me.id) ||
    (by === "unassigned" && task.assigneeId === null) ||
    (by === "late" && isTaskLate(task, now));

  const groups = [
    ...phases.map((phase) => ({ phase, list: tasks.filter((task) => task.phaseId === phase.id) })),
    { phase: null, list: tasks.filter((task) => !phases.some((phase) => phase.id === task.phaseId)) },
  ].filter(({ phase, list }) => phase || list.length);
  const shownGroups =
    filter === "all"
      ? groups
      : groups
          .map((group) => ({ ...group, list: group.list.filter((task) => passes(task, filter)) }))
          .filter(({ list }) => list.length);

  /** Preparation, the days themselves and wrap-up, dated around the event. */
  async function addTemplate() {
    const start = event.startAt ? dayKey(event.startAt) : today;
    const end = event.endAt ? dayKey(event.endAt) : start;
    const plan = [
      { name: t("template_before"), startDate: addDays(start, -7), endDate: start },
      { name: t("template_during"), startDate: start, endDate: end },
      { name: t("template_after"), startDate: end, endDate: addDays(end, 3) },
    ];
    try {
      for (const [index, phase] of plan.entries()) {
        await createPhase.run({ values: { ...phase, description: "" }, sortOrder: index + 1 });
      }
      toast.success(t("templateAdded"));
    } catch {
      // `run` has shown why; phases already saved stay and the rest can be added by hand.
    }
  }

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
  const templateButton =
    canEdit && phasesQuery.data && !phases.length ? (
      <Button variant="outline" disabled={createPhase.isPending} onClick={() => void addTemplate()}>
        <LayoutListIcon aria-hidden="true" />
        {t("templateUse")}
      </Button>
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
              {groups.length ? templateButton : null}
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
      {tasks.length ? (
        <SegmentedControl
          label={t("filterTasks")}
          value={filter}
          onValueChange={setFilter}
          options={FILTERS.filter((value) => value !== "me" || me).map((value) => ({
            value,
            label: t(`tasks_${value}`),
            count: tasks.filter((task) => passes(task, value)).length,
          }))}
        />
      ) : null}
      <QueryState<unknown> query={phasesQuery.error ? phasesQuery : tasksQuery} rows={5}>
        {() =>
          shownGroups.length ? (
            shownGroups.map(({ phase, list }) => {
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
          ) : groups.length ? (
            <Panel>
              <EmptyState
                title={t("noTasksMatch")}
                action={
                  <Button variant="outline" onClick={() => setFilter("all")}>
                    {t("showAllTasks")}
                  </Button>
                }
              />
            </Panel>
          ) : (
            <Panel>
              <EmptyState
                title={t("noPhases")}
                description={t("noPhasesHint")}
                action={
                  canEdit ? (
                    <div className="flex flex-wrap justify-center gap-2">
                      {templateButton}
                      {addTask()}
                    </div>
                  ) : undefined
                }
              />
            </Panel>
          )
        }
      </QueryState>
    </PageColumns>
  );
}
