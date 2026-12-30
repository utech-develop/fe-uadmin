import "server-only";

import type { CurrentUser } from "@/shared/auth/types";

export type BackendIdentity = { userId: number; companyId: number | null };

export function backendIdentity(user: CurrentUser): BackendIdentity | null {
  const userId = Number(user.id);
  if (!Number.isSafeInteger(userId) || userId <= 0) return null;
  return {
    userId,
    companyId: user.organization ? Number(user.organization.id) : null,
  };
}
