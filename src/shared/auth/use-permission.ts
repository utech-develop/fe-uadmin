"use client";

import { useSession } from "next-auth/react";

import { hasPermission, type PermissionCheck } from "./permissions";
import type { CurrentUser } from "./types";

export function useCurrentUser(): {
  user: CurrentUser | null;
  status: "loading" | "authenticated" | "unauthenticated";
} {
  const { data, status } = useSession();
  return { user: data?.user ?? null, status };
}

/** `usePermission("event:create")` → true when the signed-in user may do it. */
export function usePermission(required: PermissionCheck): boolean {
  const { user } = useCurrentUser();
  return hasPermission(user, required);
}
