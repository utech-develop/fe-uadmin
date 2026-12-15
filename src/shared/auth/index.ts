// Client-safe exports. Server helpers live in `*.server.ts` and are imported directly.
export { Can } from "./can";
export { canAccessPath, homePath, matchesPath } from "./access";
export { hasPermission, type PermissionCheck } from "./permissions";
export { useCurrentUser, usePermission } from "./use-permission";
export { loginUrl, redirectToLogin } from "./client-session";
export { LOGIN_PATH, FORBIDDEN_PATH, safeCallbackUrl } from "./paths";
export type { AccountType, CurrentUser, OrgRole, Permission } from "./types";
