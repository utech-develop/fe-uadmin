import { z } from "zod";

import { EVENT_KINDS, GENDERS, REMINDER_CHANNELS, REMINDER_TARGETS } from "@/shared/api/enums";
import { toOffsetDateTime } from "@/shared/utils/format";
import { rules, type ValidationT } from "@/shared/utils/validation";

/** `""` means "all"; keys become query parameters. */
export const EVENT_FILTER_DEFAULTS = { keyword: "", timing: "" };
export const EVENT_SORT_FIELDS = ["name", "startAt"] as const;
export const PARTICIPANT_FILTER_DEFAULTS = { keyword: "", show: "" };

const isAfter = (end: string, start: string) => !end || !start || end > start;

export function createEventInfoSchema(t: ValidationT) {
  return z.object({
    name: rules.requiredText(t, 250),
    kind: z.enum(EVENT_KINDS),
    departureId: z.string(),
    startAt: z.string().min(1, t("required")),
    endAt: z.string().min(1, t("required")),
    meetingPoint: rules.optionalText(t, 300),
    description: rules.optionalText(t, 4000),
  });
}

export function createStopSchema(t: ValidationT) {
  const coordinate = (limit: number) =>
    z
      .number()
      .min(-limit, t("min", { min: -limit }))
      .max(limit, t("max", { max: limit }))
      .optional();
  return z
    .object({
      name: rules.requiredText(t, 200),
      address: rules.optionalText(t, 300),
      gatherAt: z.string().min(1, t("required")),
      startAt: z.string(),
      endAt: z.string(),
      requiresCheckin: z.boolean(),
      latitude: coordinate(90),
      longitude: coordinate(180),
      description: rules.optionalText(t, 2000),
    })
    .refine((value) => isAfter(value.endAt, value.startAt || value.gatherAt), {
      path: ["endAt"],
      message: t("endAfterStart"),
    });
}
export type StopInput = z.infer<ReturnType<typeof createStopSchema>>;
export const STOP_DEFAULTS: StopInput = {
  name: "",
  address: "",
  gatherAt: "",
  startAt: "",
  endAt: "",
  requiresCheckin: true,
  latitude: undefined,
  longitude: undefined,
  description: "",
};

export function createParticipantSchema(t: ValidationT) {
  return z.object({
    fullName: rules.requiredText(t, 120),
    phone: rules.optionalPhoneVn(t),
    email: rules.optionalEmail(t),
    idNumber: rules.optionalText(t, 20),
    birthDate: z.string(),
    gender: z.union([z.literal(""), z.enum(GENDERS)]),
  });
}
/** The person has the QR ticket, opened or not. */
export const hasTicket = (person: { ticketStatus: string | null }) =>
  person.ticketStatus === "SENT" || person.ticketStatus === "RECEIVED";
export type ParticipantInput = z.infer<ReturnType<typeof createParticipantSchema>>;
export const PARTICIPANT_DEFAULTS: ParticipantInput = {
  fullName: "",
  phone: "",
  email: "",
  idNumber: "",
  birthDate: "",
  gender: "",
};

/** The four steps of "Tạo sự kiện" as one form. */
export function createEventSchema(t: ValidationT) {
  return createEventInfoSchema(t)
    .extend({
      stops: z.array(createStopSchema(t)),
      participants: z.array(createParticipantSchema(t)),
      contactName: rules.optionalText(t, 120),
      contactPhone: rules.optionalPhoneVn(t),
    })
    .refine((value) => isAfter(value.endAt, value.startAt), { path: ["endAt"], message: t("endAfterStart") });
}
export type EventInput = z.infer<ReturnType<typeof createEventSchema>>;
export const EVENT_DEFAULTS: EventInput = {
  name: "",
  kind: "TOUR",
  departureId: "",
  startAt: "",
  endAt: "",
  meetingPoint: "",
  description: "",
  stops: [],
  participants: [],
  contactName: "",
  contactPhone: "",
};

export function createPhaseSchema(t: ValidationT) {
  return z
    .object({
      name: rules.requiredText(t, 200),
      startDate: z.string(),
      endDate: z.string(),
      description: rules.optionalText(t, 2000),
    })
    .refine((value) => !value.endDate || !value.startDate || value.endDate >= value.startDate, {
      path: ["endDate"],
      message: t("endAfterStart"),
    });
}
export type PhaseInput = z.infer<ReturnType<typeof createPhaseSchema>>;
export const PHASE_DEFAULTS: PhaseInput = { name: "", startDate: "", endDate: "", description: "" };

export function createTaskSchema(t: ValidationT) {
  return z.object({
    title: rules.requiredText(t, 250),
    phaseId: z.string(),
    assigneeId: z.string(),
    dueAt: z.string(),
    description: rules.optionalText(t, 2000),
  });
}
export type TaskInput = z.infer<ReturnType<typeof createTaskSchema>>;
export const TASK_DEFAULTS: TaskInput = { title: "", phaseId: "", assigneeId: "", dueAt: "", description: "" };

export function createMemberSchema(t: ValidationT) {
  return z.object({
    employeeId: rules.requiredSelect(t),
    roleId: z.string(),
    userId: rules.int(t, 1, Number.MAX_SAFE_INTEGER),
  });
}
export type MemberInput = z.input<ReturnType<typeof createMemberSchema>>;

/** `offset` sends relative to the stop's gathering time, `time` at a chosen moment, `now` in a minute. */
export const REMINDER_TIMINGS = ["now", "time", "offset"] as const;
export const REMINDER_OFFSETS = [15, 30, 45, 60, 120, 1440] as const;

export function createReminderSchema(t: ValidationT) {
  return z
    .object({
      target: z.enum(REMINDER_TARGETS),
      channel: z.enum(REMINDER_CHANNELS),
      stopId: z.string(),
      timing: z.enum(REMINDER_TIMINGS),
      offsetMinutes: z.string(),
      scheduledAt: z.string(),
      message: rules.requiredText(t, 640),
    })
    .superRefine((value, context) => {
      const needsStop = value.timing === "offset" || value.target === "NOT_CHECKED";
      if (needsStop && !value.stopId) {
        context.addIssue({ code: "custom", path: ["stopId"], message: t("requiredSelect") });
      }
      if (value.timing !== "time") return;
      if (!value.scheduledAt) context.addIssue({ code: "custom", path: ["scheduledAt"], message: t("required") });
      else if (Date.parse(toOffsetDateTime(value.scheduledAt) ?? "") <= Date.now()) {
        context.addIssue({ code: "custom", path: ["scheduledAt"], message: t("inFuture") });
      }
    });
}
export type ReminderInput = z.infer<ReturnType<typeof createReminderSchema>>;
export const REMINDER_DEFAULTS: ReminderInput = {
  target: "ALL",
  channel: "APP",
  stopId: "",
  timing: "time",
  offsetMinutes: "30",
  scheduledAt: "",
  message: "",
};
