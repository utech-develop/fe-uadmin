import { api } from "@/shared/api/client";
import type {
  Attendance,
  EventMember,
  EventPhase,
  EventReminder,
  EventStop,
  EventTask,
  Participant,
  TravelEvent,
} from "@/shared/api/contract";
import type { AttendanceStatus, TaskStatus } from "@/shared/api/enums";
import { toOffsetDateTime } from "@/shared/utils/format";
import { runBatch, type BatchResult } from "@/shared/utils/run-batch";

import type { EventInput, ParticipantInput, PhaseInput, ReminderInput, StopInput, TaskInput } from "../types/events";

const idOrNull = (value: string) => (value ? Number(value) : null);
const orNull = (value: string) => value || null;

function stopBody(input: StopInput, sortOrder: number) {
  return {
    sortOrder,
    name: input.name,
    address: orNull(input.address),
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
    gatherAt: toOffsetDateTime(input.gatherAt),
    startAt: toOffsetDateTime(input.startAt),
    endAt: toOffsetDateTime(input.endAt),
    requiresCheckin: input.requiresCheckin,
    description: orNull(input.description),
  };
}

export const eventsApi = {
  addStop: (eventId: number, input: StopInput, sortOrder: number) =>
    api.post<EventStop>(`events/${eventId}/stops`, stopBody(input, sortOrder)),

  addParticipant: (eventId: number, input: ParticipantInput) =>
    api.post<Participant>(`events/${eventId}/participants`, {
      fullName: input.fullName,
      phone: orNull(input.phone),
      email: orNull(input.email),
      idNumber: orNull(input.idNumber),
      birthDate: orNull(input.birthDate),
      gender: orNull(input.gender),
    }),

  /**
   * The backend creates the event, its stops and its participants with
   * separate calls. A stop or person that fails does not undo the event: the
   * caller opens it and shows what is missing.
   */
  async create(input: EventInput, onProgress: (done: number, total: number) => void) {
    const total = 1 + input.stops.length + input.participants.length;
    onProgress(0, total);
    const event = await api.post<TravelEvent>("events", {
      name: input.name,
      kind: input.kind,
      departureId: idOrNull(input.departureId),
      startAt: toOffsetDateTime(input.startAt),
      endAt: toOffsetDateTime(input.endAt),
      meetingPoint: orNull(input.meetingPoint),
      contactName: orNull(input.contactName),
      contactPhone: orNull(input.contactPhone),
      description: orNull(input.description),
    });
    const stops = await runBatch(
      input.stops.map((stop, index) => ({ name: stop.name, stop, index })),
      ({ stop, index }) => eventsApi.addStop(event.id, stop, index + 1),
      (done) => onProgress(1 + done, total),
      1,
    );
    const people = await runBatch(
      input.participants,
      (person) => eventsApi.addParticipant(event.id, person),
      (done) => onProgress(1 + input.stops.length + done, total),
    );
    return { event, failed: [...stops.map(({ item }) => item.name), ...people.map(({ item }) => item.fullName)] };
  },

  importParticipants: (
    eventId: number,
    rows: ParticipantInput[],
    onProgress: (done: number) => void,
  ): Promise<BatchResult<ParticipantInput>[]> =>
    runBatch(rows, (row) => eventsApi.addParticipant(eventId, row), onProgress),

  markTicketSent: (eventId: number, participantId: number) =>
    api.post<Participant>(`events/${eventId}/participants/${participantId}/ticket-sent`),

  /** Only the people already checked. The backend also lists everybody else, as `NOT_CHECKED` rows without an id. */
  attendance: async (eventId: number, stopId: number) =>
    (await api.get<Attendance[]>(`events/${eventId}/stops/${stopId}/attendance`)).filter(
      (row) => row.status !== "NOT_CHECKED",
    ),
  mark: (eventId: number, stopId: number, participantId: number, status: AttendanceStatus) =>
    api.post<Attendance>(`events/${eventId}/stops/${stopId}/attendance`, { participantId, status, method: "MANUAL" }),
  scanTicket: (eventId: number, stopId: number, ticketCode: string) =>
    api.post<Attendance>(`events/${eventId}/stops/${stopId}/attendance`, {
      ticketCode,
      status: "PRESENT",
      method: "QR",
    }),

  phases: (eventId: number) => api.get<EventPhase[]>(`events/${eventId}/phases`),
  addPhase: (eventId: number, input: PhaseInput, sortOrder: number) =>
    api.post<EventPhase>(`events/${eventId}/phases`, {
      name: input.name,
      sortOrder,
      startDate: orNull(input.startDate),
      endDate: orNull(input.endDate),
      description: orNull(input.description),
    }),

  tasks: (eventId: number) => api.get<EventTask[]>(`events/${eventId}/tasks`),
  addTask: (eventId: number, input: TaskInput) =>
    api.post<EventTask>(`events/${eventId}/tasks`, {
      title: input.title,
      phaseId: idOrNull(input.phaseId),
      assigneeId: idOrNull(input.assigneeId),
      dueAt: toOffsetDateTime(input.dueAt),
      description: orNull(input.description),
    }),
  setTaskStatus: (eventId: number, taskId: number, status: TaskStatus) =>
    api.patch<EventTask>(`events/${eventId}/tasks/${taskId}/status`, { status }),

  members: (eventId: number) => api.get<EventMember[]>(`events/${eventId}/members`),
  addMember: (eventId: number, input: { employeeId: string; roleId: string; userId: number }) =>
    api.post<EventMember>(`events/${eventId}/members`, {
      userId: input.userId,
      employeeId: idOrNull(input.employeeId),
      roleId: idOrNull(input.roleId),
    }),

  addReminder(eventId: number, input: ReminderInput, stopTime: string | null) {
    const offset = input.timing === "offset" ? Number(input.offsetMinutes) : null;
    // "Now" leaves a minute for the request, because the backend rejects times that have passed.
    let scheduledAt: string | null = new Date(Date.now() + 60_000).toISOString();
    if (input.timing === "time") scheduledAt = toOffsetDateTime(input.scheduledAt);
    if (offset !== null && stopTime) scheduledAt = new Date(Date.parse(stopTime) - offset * 60_000).toISOString();
    return api.post<EventReminder>(`events/${eventId}/reminders`, {
      stopId: idOrNull(input.stopId),
      target: input.target,
      channel: input.channel,
      offsetMinutes: offset,
      scheduledAt,
      message: input.message,
    });
  },
  cancelReminder: (eventId: number, reminderId: number) =>
    api.patch<EventReminder>(`events/${eventId}/reminders/${reminderId}/cancel`),
};
