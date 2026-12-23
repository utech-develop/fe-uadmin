import { api } from "@/shared/api/client";
import type {
  AdminAccount,
  AdminAccountDetail,
  AuditEntry,
  IdResponse,
  SystemOverview,
  SystemSettings,
} from "@/shared/api/contract";

import type { AccountInput, SettingsInput } from "../types/system";

export type AccountStatusInput = { status: "ACTIVE" | "LOCKED"; reason?: string };

/** Proposed endpoints: only the mock backend answers them yet (docs/api/backend-contract.md). */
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

  settings: () => api.get<SystemSettings>("admin/settings"),
  saveSettings: (values: SettingsInput) => api.put<SystemSettings>("admin/settings", values),
};
