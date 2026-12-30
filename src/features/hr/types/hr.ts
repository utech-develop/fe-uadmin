import { z } from "zod";

import { EMPLOYEE_ROLES, EMPLOYEE_STATUSES, LEAVE_KINDS, SCHEDULE_KINDS, WORK_MARKS } from "@/shared/api/enums";
import { rules, type ValidationT } from "@/shared/utils/validation";

export const STAFF_FILTER_DEFAULTS = { keyword: "", status: "", department: "" };
export const STAFF_SORT_FIELDS = ["fullName", "code"] as const;
export const ATTENDANCE_FILTER_DEFAULTS = { view: "today", month: "", request: "PENDING" };
/** Rows of one import, as the backend limits it. */
export const MAX_IMPORT_ROWS = 500;

export function createInviteSchema(t: ValidationT) {
  return z.object({
    code: rules.requiredText(t, 30),
    fullName: rules.requiredText(t, 150),
    phone: rules.phoneVn(t),
    email: rules.optionalEmail(t),
    role: z.enum(EMPLOYEE_ROLES),
    departmentId: z.string(),
    positionId: z.string(),
  });
}
export type InviteInput = z.infer<ReturnType<typeof createInviteSchema>>;
export const INVITE_DEFAULTS: InviteInput = {
  ...{ code: "", fullName: "", phone: "", email: "" },
  ...{ role: "GUIDE", departmentId: "", positionId: "" },
};

export function createEmployeeSchema() {
  return z.object({
    role: z.enum(EMPLOYEE_ROLES),
    status: z.enum(EMPLOYEE_STATUSES),
    departmentId: z.string(),
    positionId: z.string(),
  });
}
export type EmployeeInput = z.infer<ReturnType<typeof createEmployeeSchema>>;

export function createCorrectionSchema(t: ValidationT) {
  return z.object({
    workDate: rules.requiredText(t, 10),
    mark: z.enum(WORK_MARKS),
    reason: rules.requiredText(t, 500),
  });
}
export type CorrectionInput = z.infer<ReturnType<typeof createCorrectionSchema>>;

export function createLeaveSchema(t: ValidationT) {
  return z
    .object({
      employeeId: rules.requiredSelect(t),
      kind: z.enum(LEAVE_KINDS),
      fromAt: rules.requiredText(t, 16),
      toAt: rules.requiredText(t, 16),
      reason: rules.requiredText(t, 500),
    })
    .refine((value) => value.toAt > value.fromAt, { path: ["toAt"], message: t("endAfterStart") });
}
export type LeaveInput = z.infer<ReturnType<typeof createLeaveSchema>>;

export function createPolicySchema(t: ValidationT) {
  return z
    .object({
      workStart: rules.requiredText(t, 5),
      workEnd: rules.requiredText(t, 5),
      breakMinutes: rules.int(t, 0, 720),
      lateGraceMinutes: rules.int(t, 0, 180),
      /** "1" Monday … "7" Sunday, as the backend numbers them. */
      workdays: z.array(z.string()).min(1, t("required")),
      tourDayUnits: z.number({ error: t("required") }).min(0.1, t("min", { min: 0.1 })),
    })
    .refine((value) => value.workEnd > value.workStart, { path: ["workEnd"], message: t("endAfterStart") });
}
export type PolicyInput = z.infer<ReturnType<typeof createPolicySchema>>;

export function createAssignmentSchema(t: ValidationT) {
  return z
    .object({
      employeeId: rules.requiredSelect(t),
      kind: z.enum(SCHEDULE_KINDS),
      eventId: z.string(),
      roleId: z.string(),
      title: rules.requiredText(t, 200),
      startAt: rules.requiredText(t, 16),
      endAt: rules.requiredText(t, 16),
    })
    .refine((value) => value.endAt > value.startAt, { path: ["endAt"], message: t("endAfterStart") })
    .refine((value) => value.kind !== "EVENT" || value.eventId, { path: ["eventId"], message: t("requiredSelect") });
}
export type AssignmentInput = z.infer<ReturnType<typeof createAssignmentSchema>>;
