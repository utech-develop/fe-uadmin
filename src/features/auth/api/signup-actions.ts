"use server";

import { randomInt, randomUUID } from "node:crypto";

import { addSignedUpUser, mockUserStore } from "@/mock-data/users.server";
import { isApiError } from "@/shared/api/api-error";
import { backendRequest } from "@/shared/api/backend.server";
import { SIGNUP_PATHS } from "@/shared/api/bff-rules";
import { getServerEnv, usesMockAuth } from "@/shared/config/env.server";

import { ORG_TYPES, type SignupInput } from "../types/schemas";

/**
 * Company and sales partner sign-up. The backend has no sign-up API yet, so this runs only with
 * the mock accounts: the phone code lives here, and accounts
 * are created in the mock backend (`POST auth/register`, proposed).
 */
export type SignupStart =
  | { ok: true; expiresInSeconds: number; developmentCode?: string }
  | { ok: false; code: "UNAVAILABLE" | "INVALID" | "PHONE_TAKEN" | "BAD_INVITE" };
export type SignupFinish =
  { ok: true; token: string } | { ok: false; code: "UNAVAILABLE" | "INVALID_CODE" | "EXPIRED" | "TOO_MANY" | "FAILED" };

const CODE_SECONDS = 120;
const text = (value: unknown, max = 200) => typeof value === "string" && value.trim().length > 0 && value.length <= max;

function isValid(input: SignupInput) {
  return (
    text(input.fullName) &&
    typeof input.companyName === "string" &&
    typeof input.invite === "string" &&
    input.invite.length <= 64 &&
    (input.kind === "sale" || (input.kind === "org" && text(input.companyName))) &&
    /^0\d{9}$/.test(input.phone) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) &&
    Array.isArray(input.companyTypes) &&
    (input.kind === "sale" || input.companyTypes.length > 0) &&
    input.companyTypes.every((type) => (ORG_TYPES as readonly string[]).includes(type))
  );
}

export async function startSignupAction(input: SignupInput): Promise<SignupStart> {
  if (!usesMockAuth()) return { ok: false, code: "UNAVAILABLE" };
  if (!input || !isValid(input)) return { ok: false, code: "INVALID" };
  if (mockUserStore.users.some((user) => user.username === input.phone)) return { ok: false, code: "PHONE_TAKEN" };
  if (input.kind === "sale" && input.invite.trim() && input.invite.trim().toUpperCase() !== "XANH24")
    return { ok: false, code: "BAD_INVITE" };
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  mockUserStore.signups.set(input.phone, {
    ...input,
    fullName: input.fullName.trim(),
    companyName: input.companyName.trim(),
    email: input.email.trim(),
    code,
    expiresAt: Date.now() + CODE_SECONDS * 1000,
    attempts: 0,
  });
  return {
    ok: true,
    expiresInSeconds: CODE_SECONDS,
    developmentCode: getServerEnv().APP_ENV !== "production" ? code : undefined,
  };
}

export async function finishSignupAction(phone: string, code: string): Promise<SignupFinish> {
  if (!usesMockAuth()) return { ok: false, code: "UNAVAILABLE" };
  const signup = typeof phone === "string" ? mockUserStore.signups.get(phone) : undefined;
  if (!signup || signup.expiresAt <= Date.now()) return { ok: false, code: "EXPIRED" };
  if (signup.attempts >= 5) return { ok: false, code: "TOO_MANY" };
  if (code !== signup.code) {
    signup.attempts += 1;
    return { ok: false, code: "INVALID_CODE" };
  }
  try {
    const backend = await backendRequest<{ userId: number; companyId: number | null }>({
      method: "POST",
      path: SIGNUP_PATHS.register,
      body: {
        fullName: signup.fullName,
        phone: signup.phone,
        email: signup.email,
        ...(signup.kind === "sale"
          ? { kind: "sale", invite: signup.invite.trim().toUpperCase() }
          : { companyName: signup.companyName, companyTypes: signup.companyTypes }),
      },
    });
    if ((signup.kind === "org") !== (backend.companyId != null)) return { ok: false, code: "FAILED" };
    mockUserStore.signups.delete(phone);
    const user = addSignedUpUser(signup, backend);
    const token = randomUUID();
    mockUserStore.signinTokens.set(token, { userId: user.id, expiresAt: Date.now() + 60_000 });
    return { ok: true, token };
  } catch (error) {
    return { ok: false, code: isApiError(error) && error.status === 409 ? "EXPIRED" : "FAILED" };
  }
}
