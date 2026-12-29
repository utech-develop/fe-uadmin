import { api } from "@/shared/api/client";
import type {
  AttendanceSheet,
  Employee,
  EmployeeTask,
  IdResponse,
  Invitation,
  WorkPolicy,
} from "@/shared/api/contract";
import { toOffsetDateTime } from "@/shared/utils/format";

import type {
  AssignmentInput,
  CorrectionInput,
  EmployeeInput,
  InviteInput,
  LeaveInput,
  PolicyInput,
} from "../types/hr";

const BASE = "companies/me";
const id = (value: string) => (value ? Number(value) : null);

export const hrApi = {
  employee: (employeeId: number) => api.get<Employee>(`${BASE}/employees/${employeeId}`),
  tasks: (employeeId: number) => api.getAll<EmployeeTask>(`${BASE}/employees/${employeeId}/tasks`),
  invite: (values: InviteInput) =>
    api.post<Invitation>(`${BASE}/employees`, {
      ...values,
      email: values.email || null,
      departmentId: id(values.departmentId),
      positionId: id(values.positionId),
    }),
  importFile: (file: File) => api.upload<Invitation[]>(`${BASE}/employees/import`, file),
  change: (employeeId: number, values: EmployeeInput) =>
    api.patch<IdResponse>(`${BASE}/employees/${employeeId}`, {
      ...values,
      departmentId: id(values.departmentId),
      positionId: id(values.positionId),
    }),

  today: () => api.getAll<AttendanceSheet>(`${BASE}/attendance/today`),
  /** `month` is `YYYY-MM`. */
  month: (month: string, employeeId?: number) =>
    api.getAll<AttendanceSheet>(`${BASE}/attendance`, { month, employeeId }),
  correct: (employeeId: number, values: CorrectionInput) =>
    api.put<IdResponse>(`${BASE}/employees/${employeeId}/attendance`, values),
  /** Clocks somebody in or out at the server's current time. */
  clock: (employeeId: number, action: "IN" | "OUT") =>
    api.post<IdResponse>(`${BASE}/employees/${employeeId}/clock`, { action }),
  createRequest: ({ employeeId, kind, fromAt, toAt, reason }: LeaveInput) =>
    api.post<IdResponse>(`${BASE}/employees/${employeeId}/requests`, {
      ...{ kind, reason, fromAt: toOffsetDateTime(fromAt), toAt: toOffsetDateTime(toAt) },
    }),
  review: (requestId: number, approved: boolean, note: string) =>
    api.patch<IdResponse>(`${BASE}/requests/${requestId}`, { approved, note: note || null }),
  policy: () => api.get<WorkPolicy>(`${BASE}/policy`),
  savePolicy: (values: PolicyInput) =>
    api.put<IdResponse>(`${BASE}/policy`, { ...values, workdays: [...values.workdays].sort().join(",") }),

  assign: (values: AssignmentInput) =>
    api.post<IdResponse>(`${BASE}/schedules`, {
      employeeId: Number(values.employeeId),
      kind: values.kind,
      title: values.title,
      startAt: toOffsetDateTime(values.startAt),
      endAt: toOffsetDateTime(values.endAt),
      eventId: values.kind === "EVENT" ? id(values.eventId) : null,
      roleId: values.kind === "EVENT" ? id(values.roleId) : null,
    }),
  unassign: (scheduleId: number) => api.delete<IdResponse>(`${BASE}/schedules/${scheduleId}`),
};
