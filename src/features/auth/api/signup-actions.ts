"use server";

import { z } from "zod";

import { isApiError } from "@/shared/api/api-error";
import { backendRequest } from "@/shared/api/backend.server";
import { SIGNUP_PATHS } from "@/shared/api/bff-rules";

import { createSignupSchema, type SignupInput } from "../types/schemas";
import { developmentCode } from "./development-code.server";

type SignupFailure = {
  ok: false;
  code: "INVALID" | "DUPLICATE" | "FAILED";
  /** The backend's own Vietnamese text, when it sent one. */
  message?: string;
};
/** Where the code went. */
export type SignupChannel = "SMS" | "EMAIL" | "BOTH";
export type SignupStart =
  | { ok: true; signupId: number; expiresInSeconds: number; channel: SignupChannel; developmentCode?: string }
  | SignupFailure;
export type SignupFinish = { ok: true } | SignupFailure;

// The form already shows the messages; here only the verdict matters.
const inputSchema = createSignupSchema((key) => key);
const startedSchema = z.object({
  signupId: z.number().int().positive(),
  otpExpiresInSeconds: z.number().int().positive(),
  // Missing from backends before 29/12/2026, which only sent SMS.
  otpChannels: z.array(z.string()).nullish(),
  developmentCode: z.string().nullish(),
});

function toChannel(channels: string[]): SignupChannel {
  if (!channels.includes("EMAIL")) return "SMS";
  return channels.includes("SMS") ? "BOTH" : "EMAIL";
}

function toFailure(error: unknown): SignupFailure {
  if (!isApiError(error)) return { ok: false, code: "FAILED" };
  if (error.status === 400) return { ok: false, code: "INVALID" };
  // 409 covers any broken database constraint and its text helps nobody: say only that it failed.
  const message = error.hasServerMessage && error.status !== 409 ? error.message : undefined;
  return { ok: false, code: "FAILED", message };
}

/** Step 1: keeps the details in the backend and sends the code by email, SMS or both. No account exists yet. */
export async function startSignupAction(input: SignupInput): Promise<SignupStart> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "INVALID" };
  const { accountType, fullName, phone, email, companyName, companyType, inviteCode, termsAccepted } = parsed.data;
  try {
    const started = startedSchema.parse(
      await backendRequest({
        method: "POST",
        path: SIGNUP_PATHS.start,
        body: {
          ...{ accountType, fullName, phone, email, termsAccepted },
          ...(accountType === "BUSINESS_OWNER"
            ? { companyName, companyType }
            : inviteCode
              ? { inviteCode: inviteCode.toUpperCase() }
              : {}),
        },
      }),
    );
    return {
      ok: true,
      signupId: started.signupId,
      expiresInSeconds: started.otpExpiresInSeconds,
      channel: toChannel(started.otpChannels ?? []),
      developmentCode: developmentCode(started.developmentCode),
    };
  } catch (error) {
    return toFailure(error);
  }
}

/** Step 2: creates the account. The backend returns no session, so the person signs in afterwards. */
export async function finishSignupAction(signupId: number, code: string): Promise<SignupFinish> {
  if (!Number.isSafeInteger(signupId) || signupId <= 0 || typeof code !== "string" || !/^\d{6}$/.test(code))
    return { ok: false, code: "INVALID" };
  try {
    await backendRequest({ method: "POST", path: SIGNUP_PATHS.confirm(signupId), body: { code } });
    return { ok: true };
  } catch (error) {
    // Creating the account is where a phone number or an email already in use shows up as 409.
    if (isApiError(error) && error.status === 409) return { ok: false, code: "DUPLICATE" };
    return toFailure(error);
  }
}
