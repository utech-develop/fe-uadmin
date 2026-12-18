import "server-only";

import { z } from "zod";

import { ADMIN_AUTH_PATHS } from "@/shared/api/bff-rules";
import { backendRequest } from "@/shared/api/backend.server";
import { isApiError } from "@/shared/api/api-error";

import { SYSTEM_PERMISSIONS, type CurrentUser } from "./types";

const account = z.object({
  id: z.number().int().positive(),
  fullName: z.string(),
  accountType: z.string(),
});
const authResult = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresIn: z.number().int().positive(),
  tokenType: z.string().regex(/^Bearer$/i),
  account,
});

export async function authenticateAdmin(phone: string, code: string) {
  if (!/^0\d{9}$/.test(phone) || !/^[0-9]{6}$/.test(code)) return null;
  try {
    const startedAt = Date.now();
    const result = authResult.parse(
      await backendRequest({
        method: "POST",
        path: ADMIN_AUTH_PATHS.verifyOtp,
        body: { phone, code, platform: "WEB" },
      }),
    );
    const profile = account.parse(
      await backendRequest({
        method: "GET",
        path: ADMIN_AUTH_PATHS.me,
        headers: { Authorization: `Bearer ${result.accessToken}` },
      }),
    );
    if (profile.id !== result.account.id || profile.accountType.toUpperCase() !== "ADMIN") return null;
    const currentUser: CurrentUser = {
      id: String(profile.id),
      name: profile.fullName,
      email: "",
      accountType: "admin",
      orgRole: null,
      organization: null,
      permissions: [...SYSTEM_PERMISSIONS],
      canChangePassword: false,
    };
    return {
      id: currentUser.id,
      currentUser,
      backend: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresAt: startedAt + result.expiresIn * 1000,
      },
    };
  } catch (error) {
    if (isApiError(error) && error.status === 429) throw new Error("TooManyAttempts");
    if (isApiError(error) && [400, 401, 403, 410, 422].includes(error.status)) return null;
    throw new Error("AuthenticationUnavailable");
  }
}
