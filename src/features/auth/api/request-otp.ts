"use server";

import { z } from "zod";

import { isApiError } from "@/shared/api/api-error";
import { backendRequest } from "@/shared/api/backend.server";
import { ADMIN_AUTH_PATHS } from "@/shared/api/bff-rules";
import { getServerEnv } from "@/shared/config/env.server";

const resultSchema = z.object({
  expiresInSeconds: z.number().int().positive(),
  developmentCode: z.string().nullish(),
});

export async function requestOtp(phone: string) {
  if (typeof phone !== "string" || !/^0\d{9}$/.test(phone)) return { error: "invalidPhone" } as const;
  try {
    const result = resultSchema.parse(
      await backendRequest({
        method: "POST",
        path: ADMIN_AUTH_PATHS.requestOtp,
        body: { phone },
      }),
    );
    return {
      expiresInSeconds: result.expiresInSeconds,
      developmentCode:
        getServerEnv().APP_ENV !== "production" && /^\d{6}$/.test(result.developmentCode ?? "")
          ? result.developmentCode
          : undefined,
    };
  } catch (error) {
    if (isApiError(error) && error.status === 404) return { error: "unknownPhone" } as const;
    if (isApiError(error) && error.status === 429) return { error: "tooMany" } as const;
    return { error: "sendFailed" } as const;
  }
}
