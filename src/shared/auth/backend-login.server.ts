import "server-only";

import type { JWT } from "next-auth/jwt";
import { z } from "zod";

import { ADMIN_AUTH_PATHS } from "@/shared/api/bff-rules";
import { backendRequest } from "@/shared/api/backend.server";
import { isApiError } from "@/shared/api/api-error";

import { OWNER_PERMISSIONS, PERSONAL_PERMISSIONS, SYSTEM_PERMISSIONS, type CurrentUser } from "./types";

const account = z.object({
  id: z.number().int().positive(),
  fullName: z.string(),
  phone: z.string().nullish(),
  /** `CUSTOMER` belongs to the public website and cannot open this app. */
  accountType: z.enum(["SUPER_ADMIN", "BUSINESS_OWNER", "INDIVIDUAL"]),
  /** Company of a `BUSINESS_OWNER`; `/verify` is a fallback when `/me` omits it (ADR 0017). */
  companyId: z.number().int().positive().nullish(),
});
const authResult = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresIn: z.number().int().positive(),
  tokenType: z.string().regex(/^Bearer$/i),
  account,
});
const company = z.object({ name: z.string() });

/** Tokens as the session keeps them. `askedAt` is before the call, so the session never outlives the token. */
const toTokens = (result: z.infer<typeof authResult>, askedAt: number) => ({
  accessToken: result.accessToken,
  refreshToken: result.refreshToken,
  expiresAt: askedAt + result.expiresIn * 1000,
});

type Access = Pick<CurrentUser, "accountType" | "organization" | "permissions">;

async function readCompany(companyId: number, headers: Record<string, string>): Promise<CurrentUser["organization"]> {
  const id = String(companyId);
  try {
    return { id, name: company.parse(await backendRequest({ method: "GET", path: `companies/${id}`, headers })).name };
  } catch {
    // The name is only a label: a company that cannot be read now must not stop the sign-in.
    return { id, name: "" };
  }
}

/** What each backend account type may do here (ADR 0014). */
async function accessOf(profile: z.infer<typeof account>, headers: Record<string, string>): Promise<Access> {
  switch (profile.accountType) {
    case "SUPER_ADMIN":
      return { accountType: "admin", organization: null, permissions: [...SYSTEM_PERMISSIONS] };
    case "INDIVIDUAL":
      return { accountType: "personal", organization: null, permissions: [...PERSONAL_PERMISSIONS] };
    case "BUSINESS_OWNER":
      // Without a company id every company screen would fail, and new events would belong to nobody's company.
      return profile.companyId
        ? {
            accountType: "org",
            organization: await readCompany(profile.companyId, headers),
            permissions: [...OWNER_PERMISSIONS],
          }
        : { accountType: "org", organization: null, permissions: ["overview:read"] };
  }
}

export async function authenticateByOtp(phone: string, code: string) {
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
    const headers = { Authorization: `Bearer ${result.accessToken}` };
    const me = account.parse(await backendRequest({ method: "GET", path: ADMIN_AUTH_PATHS.me, headers }));
    // Some backend versions include companyId in the verified account but omit it from /me.
    const profile = { ...me, companyId: me.companyId ?? result.account.companyId };
    if (profile.id !== result.account.id) return null;
    const currentUser: CurrentUser = {
      ...(await accessOf(profile, headers)),
      id: String(profile.id),
      name: profile.fullName,
      email: "",
      phone: profile.phone ?? undefined,
      orgRole: null,
    };
    return {
      id: currentUser.id,
      currentUser,
      backend: toTokens(result, startedAt),
    };
  } catch (error) {
    if (isApiError(error) && error.status === 429) throw new Error("TooManyAttempts");
    if (isApiError(error) && [400, 401, 403, 410, 422].includes(error.status)) return null;
    throw new Error("AuthenticationUnavailable");
  }
}

/**
 * Swaps the refresh token for a new pair; the old one stops working at once.
 * The profile comes with it, so a new name, account type or company applies without signing in again.
 */
export async function refreshBackendSession(token: JWT, refreshToken: string): Promise<JWT> {
  const startedAt = Date.now();
  const result = authResult.parse(
    await backendRequest({ method: "POST", path: ADMIN_AUTH_PATHS.refresh, body: { refreshToken } }),
  );
  if (String(result.account.id) !== token.user.id) throw new Error("Refreshed session belongs to another account");
  const access = await accessOf(result.account, { Authorization: `Bearer ${result.accessToken}` });
  if (access.organization && !access.organization.name && access.organization.id === token.user.organization?.id) {
    access.organization = token.user.organization;
  }
  return {
    ...token,
    backend: toTokens(result, startedAt),
    user: { ...token.user, ...access, name: result.account.fullName, phone: result.account.phone ?? undefined },
  };
}
