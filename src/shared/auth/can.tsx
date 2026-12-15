"use client";

import type { ReactNode } from "react";

import type { PermissionCheck } from "./permissions";
import { usePermission } from "./use-permission";

/**
 * Renders `children` only when the user has `permission`. Use it to hide
 * menu items and buttons; the backend must still enforce the rule.
 */
export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: PermissionCheck;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return usePermission(permission) ? children : fallback;
}
