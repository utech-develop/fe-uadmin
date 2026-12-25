"use server";

import { z } from "zod";

import { isApiError } from "@/shared/api/api-error";
import { backendRequest } from "@/shared/api/backend.server";
import { ADMIN_AUTH_PATHS } from "@/shared/api/bff-rules";

import { developmentCode } from "./development-code.server";

const resultSchema = z.object({
  expiresInSeconds: z.number().int().positive(),
  developmentCode: z.string().nullish(),
});

type OtpError = "invalidPhone" | "unknownPhone" | "tooMany" | "sendFailed";
export type OtpRequest =
  | { error?: undefined; expiresInSeconds: number; developmentCode?: string }
  /** `message` is the backend's own Vietnamese text, when it sent one. */
  | { error: OtpError; message?: string };

export async function requestOtp(phone: string): Promise<OtpRequest> {
  if (typeof phone !== "string" || !/^0\d{9}$/.test(phone)) return { error: "invalidPhone" };
  try {
    const result = resultSchema.parse(
      await backendRequest({
        method: "POST",
        path: ADMIN_AUTH_PATHS.requestOtp,
        body: { phone },
      }),
    );
    return { expiresInSeconds: result.expiresInSeconds, developmentCode: developmentCode(result.developmentCode) };
  } catch (error) {
    if (!isApiError(error)) return { error: "sendFailed" };
    // The backend answers 401 when the number has no account that may open this app.
    if (error.status === 401 || error.status === 404) return { error: "unknownPhone" };
    if (error.status === 429) return { error: "tooMany" };
    return { error: "sendFailed", message: error.hasServerMessage ? error.message : undefined };
  }
}
