"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { Attendance } from "@/shared/api/contract";
import type { AttendanceStatus, TaskStatus } from "@/shared/api/enums";
import {
  eventKeys,
  participantsOptions,
  remindersOptions,
  statsOptions,
  stopsOptions,
  useEventsQuery,
} from "@/shared/data/events";
import { useAction } from "@/shared/hooks/use-action";

import type { ParticipantInput, PhaseInput, ReminderInput, StopInput, TaskInput } from "../types/events";
import { eventsApi } from "./events-api";

/** How often the live check-in screens ask again. */
export const LIVE_REFRESH_MS = 10_000;

export function useEventByCode(code: string) {
  const query = useEventsQuery();
  return { ...query, event: query.data?.find((item) => item.code === code) };
}

export const useStopsQuery = (eventId: number) => useQuery(stopsOptions(eventId));
export const useParticipantsQuery = (eventId: number) => useQuery(participantsOptions(eventId));
export const useRemindersQuery = (eventId: number) => useQuery(remindersOptions(eventId));

export const phasesOptions = (eventId: number) => ({
  queryKey: eventKeys.part(eventId, "phases"),
  queryFn: () => eventsApi.phases(eventId),
});
export const tasksOptions = (eventId: number) => ({
  queryKey: eventKeys.part(eventId, "tasks"),
  queryFn: () => eventsApi.tasks(eventId),
});
export const membersOptions = (eventId: number) => ({
  queryKey: eventKeys.part(eventId, "members"),
  queryFn: () => eventsApi.members(eventId),
});
export const usePhasesQuery = (eventId: number) => useQuery(phasesOptions(eventId));
export const useTasksQuery = (eventId: number) => useQuery(tasksOptions(eventId));
export const useMembersQuery = (eventId: number, enabled = true) => useQuery({ ...membersOptions(eventId), enabled });

export function useStatsQuery(eventId: number, stopId: number | undefined, isLive = false) {
  return useQuery({
    ...statsOptions(eventId, stopId ?? 0),
    enabled: stopId !== undefined,
    refetchInterval: isLive ? LIVE_REFRESH_MS : false,
  });
}

const attendanceKey = (eventId: number, stopId: number) => [...eventKeys.part(eventId, "attendance"), stopId] as const;

export function useAttendanceQuery(eventId: number, stopId: number | undefined, isLive = false) {
  return useQuery({
    queryKey: attendanceKey(eventId, stopId ?? 0),
    queryFn: () => eventsApi.attendance(eventId, stopId!),
    enabled: stopId !== undefined,
    refetchInterval: isLive ? LIVE_REFRESH_MS : false,
  });
}

/** Marks one person. The row changes at once and goes back if the backend refuses. */
export function useMarkAttendance(eventId: number, stopId: number) {
  const queryClient = useQueryClient();
  const key = attendanceKey(eventId, stopId);
  return useMutation({
    mutationFn: (input: { participantId: number; status: AttendanceStatus }) =>
      eventsApi.mark(eventId, stopId, input.participantId, input.status),
    onMutate: async ({ participantId, status }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const before = queryClient.getQueryData<Attendance[]>(key);
      const row = before?.find((item) => item.participantId === participantId);
      const next: Attendance = {
        ...(row ?? { id: -participantId, eventId, stopId, participantId, participantName: null, phone: null }),
        status,
        method: "MANUAL",
        checkedAt: new Date().toISOString(),
        checkedBy: null,
      };
      queryClient.setQueryData<Attendance[]>(key, [
        ...(before ?? []).filter((item) => item.participantId !== participantId),
        next,
      ]);
      return { before };
    },
    onError: (_error, _input, context) => queryClient.setQueryData(key, context?.before),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: key }),
        queryClient.invalidateQueries({ queryKey: eventKeys.stats(eventId, stopId) }),
      ]),
  });
}

export function useScanTicket(eventId: number, stopId: number) {
  return useAction({
    mutationFn: (ticketCode: string) => eventsApi.scanTicket(eventId, stopId, ticketCode),
    invalidate: [attendanceKey(eventId, stopId), eventKeys.stats(eventId, stopId)],
  });
}

const part = (eventId: number, name: string) => [eventKeys.part(eventId, name)];

export const useAddStop = (eventId: number) =>
  useAction({
    mutationFn: (input: { values: StopInput; sortOrder: number }) =>
      eventsApi.addStop(eventId, input.values, input.sortOrder),
    invalidate: part(eventId, "stops"),
  });

export const useAddParticipant = (eventId: number) =>
  useAction({
    mutationFn: (input: ParticipantInput) => eventsApi.addParticipant(eventId, input),
    invalidate: part(eventId, "participants"),
  });

export const useImportParticipants = (eventId: number) =>
  useAction({
    mutationFn: (input: { rows: ParticipantInput[]; onProgress: (done: number) => void }) =>
      eventsApi.importParticipants(eventId, input.rows, input.onProgress),
    invalidate: part(eventId, "participants"),
  });

export const useMarkTicketSent = (eventId: number) =>
  useAction({
    mutationFn: (participantId: number) => eventsApi.markTicketSent(eventId, participantId),
    invalidate: part(eventId, "participants"),
  });

export const useAddPhase = (eventId: number) =>
  useAction({
    mutationFn: (input: { values: PhaseInput; sortOrder: number }) =>
      eventsApi.addPhase(eventId, input.values, input.sortOrder),
    invalidate: part(eventId, "phases"),
  });

export const useAddTask = (eventId: number) =>
  useAction({
    mutationFn: (input: TaskInput) => eventsApi.addTask(eventId, input),
    invalidate: [...part(eventId, "tasks"), ["company"]],
  });

export const useSetTaskStatus = (eventId: number) =>
  useAction({
    mutationFn: (input: { taskId: number; status: TaskStatus }) =>
      eventsApi.setTaskStatus(eventId, input.taskId, input.status),
    invalidate: [...part(eventId, "tasks"), ["company"]],
  });

export const useAddMember = (eventId: number) =>
  useAction({
    mutationFn: (input: { employeeId: string; roleId: string; userId: number }) => eventsApi.addMember(eventId, input),
    invalidate: part(eventId, "members"),
  });

export const useAddReminder = (eventId: number) =>
  useAction({
    mutationFn: (input: { values: ReminderInput; stopTime: string | null }) =>
      eventsApi.addReminder(eventId, input.values, input.stopTime),
    invalidate: [...part(eventId, "reminders"), ["company", "subscription"]],
  });

export const useCancelReminder = () =>
  useAction({
    mutationFn: (input: { eventId: number; reminderId: number }) =>
      eventsApi.cancelReminder(input.eventId, input.reminderId),
    invalidate: [eventKeys.all],
  });
