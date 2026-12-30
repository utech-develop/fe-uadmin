import type { JWT } from "next-auth/jwt";

import { ACCOUNT_TYPES, type CurrentUser, type Permission } from "./types";

export type PermissionCheck = Permission | Permission[];

/** Rejects missing sessions and cookies written by an older or different user shape. Its tokens may be out of date. */
export function isKnownSession(token: JWT | null): token is JWT {
  return (
    token?.provider === "credentials" &&
    token.authMode === "backend" &&
    !!token.backend?.accessToken &&
    ACCOUNT_TYPES.includes(token.user?.accountType) &&
    Array.isArray(token.user.permissions)
  );
}

/** A known session whose backend access token still works. */
export function isActiveSession(token: JWT | null): token is JWT {
  return isKnownSession(token) && (token.backend?.expiresAt ?? 0) > Date.now();
}

/** True when the user has every permission in `required`. */
export function hasPermission(user: CurrentUser | null | undefined, required: PermissionCheck): boolean {
  if (!user) return false;
  const list = Array.isArray(required) ? required : [required];
  return list.every((permission) => user.permissions.includes(permission));
}
