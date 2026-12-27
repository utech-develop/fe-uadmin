"use client";

import { useQuery } from "@tanstack/react-query";

import { isApiError } from "@/shared/api/api-error";
import { api } from "@/shared/api/client";
import type {
  Company,
  CompanySetting,
  Employee,
  LeaveRequest,
  Schedule,
  Subscription,
  VerificationRound,
} from "@/shared/api/contract";
import type { SettingKind } from "@/shared/api/enums";
import type { KnownPermission } from "@/shared/auth/types";
import { useCurrentUser, usePermission } from "@/shared/auth/use-permission";

/** Invalidate `companyKeys.all` after any change to company data. */
export const companyKeys = {
  all: ["company"] as const,
  profile: ["company", "profile"] as const,
  employees: ["company", "employees"] as const,
  settings: ["company", "settings"] as const,
  subscription: ["company", "subscription"] as const,
  requests: ["company", "requests"] as const,
  pending: ["company", "pending"] as const,
  schedules: (month: string) => ["company", "schedules", month] as const,
};

/** Personal accounts have no company and some roles may not read a list: screens shared with them skip it. */
function useCanRead(permission: KnownPermission) {
  const isAllowed = usePermission(permission);
  return useCurrentUser().user?.accountType === "org" && isAllowed;
}

export function useCompanyQuery() {
  const enabled = useCanRead("organization:read");
  return useQuery({ queryKey: companyKeys.profile, queryFn: () => api.get<Company>("companies/me"), enabled });
}

export function useEmployeesQuery() {
  const enabled = useCanRead("staff:read");
  return useQuery({
    queryKey: companyKeys.employees,
    queryFn: () => api.getAll<Employee>("companies/me/employees"),
    enabled,
  });
}

export function useSettingsQuery() {
  const enabled = useCanRead("organization:read");
  return useQuery({
    queryKey: companyKeys.settings,
    queryFn: () => api.getAll<CompanySetting>("companies/me/settings"),
    staleTime: 5 * 60_000,
    enabled,
  });
}

export function useSubscriptionQuery() {
  const enabled = useCanRead("organization:read");
  return useQuery({
    queryKey: companyKeys.subscription,
    queryFn: () => api.get<Subscription>("companies/me/subscription"),
    enabled,
  });
}

export function useLeaveRequestsQuery() {
  const enabled = useCanRead("attendance:read");
  return useQuery({
    queryKey: companyKeys.requests,
    queryFn: () => api.getAll<LeaveRequest>("companies/me/requests"),
    enabled,
  });
}

/** Companies waiting for verification, for system administrators. */
export function usePendingCompaniesQuery() {
  const isAllowed = usePermission("system.organization:read");
  return useQuery({
    queryKey: companyKeys.pending,
    queryFn: () => api.getAll<Company>("companies/pending"),
    enabled: isAllowed,
  });
}

/** `month` is `YYYY-MM`. */
export function useSchedulesQuery(month: string) {
  const enabled = useCanRead("schedule:read");
  return useQuery({
    queryKey: companyKeys.schedules(month),
    queryFn: () => api.getAll<Schedule>("companies/me/schedules", { month }),
    enabled,
  });
}

export function settingsOf(settings: CompanySetting[] | undefined, kind: SettingKind): CompanySetting[] {
  return (settings ?? []).filter((item) => item.kind === kind);
}

/** Looks a setting up by id: department, position or event role of somebody. */
export function settingName(settings: CompanySetting[] | undefined, id: number | null | undefined): string {
  return settings?.find((item) => item.id === id)?.name ?? "";
}

/** Papers approved by an administrator. Only then may a company publish tours. */
export const isVerified = (status: string | null | undefined) => status === "VERIFIED" || status === "APPROVED";

export const needsVerification = (status: string | null | undefined) =>
  status === "UNVERIFIED" || status === "PENDING" || status === "REJECTED" || !status;
export const verificationKey = [...companyKeys.all, "verification"] as const;
/** Kept apart from the draft: once the form is sent, the backend no longer takes changes to it. */
export const trialKey = ["verification-trial"] as const;

export type VerificationFileKind = "BUSINESS_REG" | "TRAVEL_LICENSE" | "REP_ID";
export type VerificationFile = { fileId: number; fileName: string; size: number };

/** What the form remembers besides the answers. The backend stores it unread, under `form` in the snapshot. */
type VerificationProgress = {
  /** Finished parts: legal, contact, about, documents. */
  done: string[];
  files: Partial<Record<VerificationFileKind, VerificationFile>>;
  /** The owner chose to try the app before verifying. */
  skipped: boolean;
  savedAt: string | null;
  submittedAt: string | null;
};
/** What the caller's company has filled in to be verified, saved step by step. */
export type VerificationDraft = VerificationProgress & { values: Record<string, unknown> };

/** Answers saved with a verification round. The backend keeps them as text and does not check their shape. */
export function parseSnapshot(json: string | null): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(json ?? "");
    return typeof value === "object" && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export function toVerificationDraft(round: VerificationRound | null): VerificationDraft {
  const { form, ...values } = parseSnapshot(round?.snapshotJson ?? null);
  const progress = (form ?? {}) as Partial<VerificationProgress>;
  return {
    values,
    done: progress.done ?? [],
    files: progress.files ?? {},
    skipped: progress.skipped ?? false,
    savedAt: progress.savedAt ?? null,
    submittedAt: progress.submittedAt ?? null,
  };
}
export const toSnapshot = ({ values, ...form }: VerificationDraft) => ({ ...values, form });

/** Draft of the caller's company, empty before the first save; null when the backend has no verification API. */
export function useVerificationQuery(enabled = true) {
  const trial = useQuery({ queryKey: trialKey, queryFn: () => false, staleTime: Infinity, gcTime: Infinity });
  const query = useQuery({
    queryKey: verificationKey,
    queryFn: async () => {
      try {
        return toVerificationDraft(await api.get<VerificationRound>("companies/me/verification"));
      } catch (error) {
        if (isApiError(error) && error.status === 404) return null;
        // How the backend says that no round was started.
        if (isApiError(error) && error.status === 422) return toVerificationDraft(null);
        throw error;
      }
    },
    enabled,
  });
  const data = query.data && trial.data ? { ...query.data, skipped: true } : query.data;
  return { data, error: query.error, isPending: query.isPending };
}
