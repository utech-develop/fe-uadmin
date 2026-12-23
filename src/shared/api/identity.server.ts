import "server-only";

import { MOCK_COMPANY_ID, mockUserStore } from "@/mock-data/users.server";
import type { CurrentUser } from "@/shared/auth/types";
import { getServerEnv } from "@/shared/config/env.server";

export type BackendIdentity = { userId: number; companyId: number | null };

/**
 * Maps demo accounts to local backend ids in mock mode (ADR 0010).
 */
export function backendIdentity(user: CurrentUser): BackendIdentity | null {
  const account = mockUserStore.users.find((item) => item.id === user.id);
  if (!account) return null;
  const env = getServerEnv();
  const overrides = new Map(
    (env.BACKEND_USER_IDS ?? "")
      .split(",")
      .map((pair) => pair.trim().split(":"))
      .map(([username, id]) => [username, Number(id)] as const),
  );
  return {
    userId: overrides.get(account.username) ?? account.backendUserId,
    companyId:
      user.accountType === "org" ? (account.backendCompanyId ?? env.BACKEND_COMPANY_ID ?? MOCK_COMPANY_ID) : null,
  };
}
