"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/shared/api/client";
import type { AppNotification } from "@/shared/api/contract";
import { useAction } from "@/shared/hooks/use-action";

const notificationsKey = ["notifications"] as const;
/** The bell shows the newest ones only. */
const LATEST = 30;

/** Messages to the signed-in account, newest first. The backend mixes all channels in one list. */
export function useNotificationsQuery() {
  return useQuery({
    queryKey: [...notificationsKey, "list"],
    queryFn: async () => {
      const rows = await api.get<AppNotification[]>("system/notifications", { page: 0, size: LATEST });
      return rows.filter((row) => row.channel === "APP");
    },
    // Read when the bell opens: the list must agree with the counter that made somebody open it.
    staleTime: 0,
    refetchInterval: 60_000,
  });
}

/** Unread messages of the app, older ones than the list shows included. The only thing the closed bell asks for. */
export function useUnreadCountQuery() {
  return useQuery({
    queryKey: [...notificationsKey, "unread"],
    queryFn: async () => (await api.get<{ unread: number }>("system/notifications/unread-count")).unread,
    refetchInterval: 60_000,
  });
}

export const useMarkNotificationRead = () =>
  useAction({
    invalidate: [notificationsKey],
    mutationFn: (id: number) => api.patch<boolean>(`system/notifications/${id}/read`),
  });

export const useMarkAllNotificationsRead = () =>
  useAction({
    invalidate: [notificationsKey],
    mutationFn: () => api.post<{ updated: number }>("system/notifications/read-all"),
  });
