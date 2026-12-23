"use client";

import { useQuery } from "@tanstack/react-query";

import { isApiError } from "@/shared/api/api-error";
import { api } from "@/shared/api/client";
import type { AdminEvent, AdminOrganization, UserProfile } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";

/** Invalidate `systemKeys.all` after any change an administrator makes: it also shows in the overview and the audit log. */
export const systemKeys = {
  all: ["system"] as const,
  overview: ["system", "overview"] as const,
  organizations: ["system", "organizations"] as const,
  organization: (id: number) => ["system", "organizations", id] as const,
  accounts: ["system", "accounts"] as const,
  account: (id: number) => ["system", "accounts", id] as const,
  events: ["system", "events"] as const,
  auditLog: ["system", "audit-log"] as const,
  settings: ["system", "settings"] as const,
};
export const profileKey = ["profile"] as const;

/** The administrator endpoints are proposals: a backend without them answers 404. */
export const isMissingEndpoint = (error: unknown) => isApiError(error) && error.status === 404;

/** Every company, whatever its state. */
export function useAdminOrganizationsQuery(enabled = true) {
  const isAllowed = usePermission("system.organization:read");
  return useQuery({
    queryKey: systemKeys.organizations,
    queryFn: () => api.getAll<AdminOrganization>("admin/organizations"),
    enabled: enabled && isAllowed,
  });
}

/** Events of every company and person. */
export function useAdminEventsQuery() {
  const isAllowed = usePermission("system.event:read");
  return useQuery({
    queryKey: systemKeys.events,
    queryFn: () => api.getAll<AdminEvent>("admin/events"),
    enabled: isAllowed,
  });
}

/** The signed-in person as the backend knows them. The session only keeps what they had at sign-in. */
export const useProfileQuery = () =>
  useQuery({ queryKey: profileKey, queryFn: () => api.get<UserProfile>("users/me") });
