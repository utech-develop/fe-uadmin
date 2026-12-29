import { api } from "@/shared/api/client";
import type {
  AdminAccount,
  AdminAccountDetail,
  AppNotification,
  AuditEntry,
  IdResponse,
  SystemOverview,
  SystemSetting,
  TravelEvent,
} from "@/shared/api/contract";

import type { AccountInput, NoticeInput } from "../types/system";

export type SettingChange = Omit<SystemSetting, "id">;
export type AccountStatusInput = { status: "ACTIVE" | "LOCKED"; reason?: string };

/** Who gets a message, and what it is about. */
export type NotificationTarget = Pick<AppNotification, "category"> & {
  userId: number;
  companyId?: number | null;
  linkUrl?: string;
  refType?: string;
  refId?: number;
};

/** The `admin/*` endpoints are proposals: only the mock backend answers them yet (docs/api/backend-contract.md). */
export const systemApi = {
  overview: () => api.get<SystemOverview>("admin/overview"),

  accounts: () => api.getAll<AdminAccount>("admin/accounts"),
  account: (id: number) => api.get<AdminAccountDetail>(`admin/accounts/${id}`),
  addAccount: ({ companyId, orgRole, ...values }: AccountInput) =>
    api.post<IdResponse>("admin/accounts", {
      ...values,
      ...(values.accountType === "ORG" ? { companyId: Number(companyId), orgRole } : {}),
    }),
  setAccountStatus: (id: number, body: AccountStatusInput) =>
    api.patch<IdResponse>(`admin/accounts/${id}/status`, body),
  setAccountType: (id: number, accountType: "ADMIN" | "PERSONAL") =>
    api.patch<IdResponse>(`admin/accounts/${id}/type`, { accountType }),
  resendInvitation: (id: number) => api.post<IdResponse>(`admin/accounts/${id}/invitation`),

  notify: (body: NotificationTarget & NoticeInput) => api.post<AppNotification>("system/admin/notifications", body),
  /** Any event of the backend, by its exact code. */
  eventByCode: (code: string) => api.get<TravelEvent>(`events/${encodeURIComponent(code)}`),

  auditLog: () => api.getAll<AuditEntry>("admin/audit-log"),

  settings: () => api.get<SystemSetting[]>("system/admin/settings"),
  /** One request per setting. Saving again after a failure half way is safe: each request replaces its setting. */
  saveSettings: async (settings: SettingChange[]) => {
    for (const { key, ...body } of settings) await api.put<SystemSetting>(`system/admin/settings/${key}`, body);
  },
};
