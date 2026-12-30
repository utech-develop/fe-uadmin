import { api } from "@/shared/api/client";
import type {
  AdminAccount,
  AdminAccountDetail,
  AuditEntry,
  AppNotification,
  IdResponse,
  SendSystemNotificationInput,
  SystemPermissionInfo,
  SystemRole,
  SystemOverview,
  SystemSetting,
} from "@/shared/api/contract";

import type { AccountInput } from "../types/system";

export type SettingChange = Omit<SystemSetting, "id">;
export type AccountStatusInput = { status: "ACTIVE" | "LOCKED"; reason?: string };

/** All but the settings are proposed endpoints; backend support is tracked in docs/api/backend-contract.md. */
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

  auditLog: () => api.getAll<AuditEntry>("admin/audit-log"),

  roles: () => api.get<SystemRole[]>("system/admin/roles"),
  permissions: () => api.get<SystemPermissionInfo[]>("system/admin/permissions"),
  sendNotification: (input: SendSystemNotificationInput) =>
    api.post<AppNotification>("system/admin/notifications", input),

  settings: () => api.get<SystemSetting[]>("system/admin/settings"),
  /** One request per setting. Saving again after a failure half way is safe: each request replaces its setting. */
  saveSettings: async (settings: SettingChange[]) => {
    for (const { key, ...body } of settings) await api.put<SystemSetting>(`system/admin/settings/${key}`, body);
  },
};
