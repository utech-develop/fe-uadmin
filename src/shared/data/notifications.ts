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
    queryKey: notificationsKey,
    queryFn: async () => {
      const rows = await api.get<AppNotification[]>("system/notifications", { page: 0, size: LATEST });
      return rows.filter((row) => row.channel === "APP");
    },
    refetchInterval: 60_000,
  });
}

export const useMarkNotificationRead = () =>
  useAction({
    invalidate: [notificationsKey],
    mutationFn: (id: number) => api.patch<boolean>(`system/notifications/${id}/read`),
  });
