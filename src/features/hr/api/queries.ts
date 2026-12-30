"use client";

import { useQueries, useQuery } from "@tanstack/react-query";

import { api } from "@/shared/api/client";
import type { Schedule } from "@/shared/api/contract";
import { companyKeys } from "@/shared/data/company";
import { useAction } from "@/shared/hooks/use-action";

import type { AssignmentInput, CorrectionInput, EmployeeInput, LeaveInput, PolicyInput } from "../types/hr";
import { hrApi } from "./hr-api";

const hrKeys = {
  employee: (employeeId: number) => [...companyKeys.all, "employee", employeeId] as const,
  tasks: (employeeId: number) => [...companyKeys.all, "employee", employeeId, "tasks"] as const,
  attendance: [...companyKeys.all, "attendance"] as const,
  policy: [...companyKeys.all, "policy"] as const,
  schedules: [...companyKeys.all, "schedules"] as const,
};

export const useEmployeeQuery = (employeeId: number) =>
  useQuery({ queryKey: hrKeys.employee(employeeId), queryFn: () => hrApi.employee(employeeId) });
export const useEmployeeTasksQuery = (employeeId: number) =>
  useQuery({ queryKey: hrKeys.tasks(employeeId), queryFn: () => hrApi.tasks(employeeId) });

export const useTodayAttendanceQuery = () =>
  useQuery({ queryKey: [...hrKeys.attendance, "today"], queryFn: hrApi.today, refetchInterval: 60_000 });
/** `month` is `YYYY-MM`. */
export const useMonthAttendanceQuery = (month: string, employeeId?: number) =>
  useQuery({
    queryKey: [...hrKeys.attendance, month, employeeId ?? "all"],
    queryFn: () => hrApi.month(month, employeeId),
  });
export const usePolicyQuery = () => useQuery({ queryKey: hrKeys.policy, queryFn: hrApi.policy });

/** Assignments touching any of `months` (`YYYY-MM`), each listed once. */
export function useSchedulesOfMonths(months: string[]) {
  return useQueries({
    queries: months.map((month) => ({
      queryKey: companyKeys.schedules(month),
      queryFn: () => api.getAll<Schedule>("companies/me/schedules", { month }),
    })),
    combine: (results) => {
      const isReady = results.every((result) => result.data);
      const rows = new Map(results.flatMap((result) => result.data ?? []).map((item) => [item.id, item]));
      return {
        data: isReady ? [...rows.values()] : undefined,
        error: results.find((result) => result.error)?.error ?? null,
        refetch: () => Promise.all(results.map((result) => result.refetch())),
      };
    },
  });
}

/** New employees also count towards the plan limit, so everything about the company is refreshed. */
export const useInviteEmployee = () => useAction({ mutationFn: hrApi.invite, invalidate: [companyKeys.all] });
export const useImportEmployees = () => useAction({ mutationFn: hrApi.importFile, invalidate: [companyKeys.all] });
export const useChangeEmployee = () =>
  useAction({
    mutationFn: ({ id, values }: { id: number; values: EmployeeInput }) => hrApi.change(id, values),
    invalidate: [companyKeys.all],
  });
export const useCorrectAttendance = () =>
  useAction({
    mutationFn: ({ employeeId, values }: { employeeId: number; values: CorrectionInput }) =>
      hrApi.correct(employeeId, values),
    invalidate: [hrKeys.attendance],
  });
export const useClock = () =>
  useAction({
    mutationFn: ({ employeeId, action }: { employeeId: number; action: "IN" | "OUT" }) =>
      hrApi.clock(employeeId, action),
    invalidate: [hrKeys.attendance],
  });
export const useCreateRequest = () =>
  useAction({ mutationFn: (values: LeaveInput) => hrApi.createRequest(values), invalidate: [companyKeys.requests] });
export const useReviewRequest = () =>
  useAction({
    mutationFn: ({ id, approved, note }: { id: number; approved: boolean; note: string }) =>
      hrApi.review(id, approved, note),
    invalidate: [companyKeys.requests, hrKeys.attendance, hrKeys.schedules],
  });
export const useSavePolicy = () =>
  useAction({ mutationFn: (values: PolicyInput) => hrApi.savePolicy(values), invalidate: [hrKeys.policy] });
export const useAssign = () =>
  useAction({ mutationFn: (values: AssignmentInput) => hrApi.assign(values), invalidate: [hrKeys.schedules] });
export const useUnassign = () =>
  useAction({ mutationFn: (id: number) => hrApi.unassign(id), invalidate: [hrKeys.schedules] });
