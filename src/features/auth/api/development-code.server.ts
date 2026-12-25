import "server-only";

import { getServerEnv } from "@/shared/config/env.server";

/** The code a test backend sends back while it has no SMS gateway. Never shown in production (ADR 0012). */
export function developmentCode(code: string | null | undefined): string | undefined {
  return getServerEnv().APP_ENV !== "production" && code && /^\d{6}$/.test(code) ? code : undefined;
}
