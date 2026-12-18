import "server-only";

import { z } from "zod";

/**
 * Server-side environment, validated once on first use and at startup
 * (see `src/instrumentation.ts`). Nothing here is sent to the browser.
 */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  APP_ENV: z.enum(["dev", "staging", "production"]).default("dev"),
  AUTH_MODE: z.enum(["backend", "mock"]).default("backend"),
  /** Backend base URL including the version, e.g. https://api.example.com/api/v1. */
  // Not z.httpUrl(): it rejects localhost.
  API_BASE_URL: z.url({ protocol: /^https?$/ }).optional(),
  /**
   * Backend ids of the demo accounts in mock mode:
   * `admin:1,owner:2,manager:3`. Missing accounts keep the ids in `src/mock-data`.
   */
  BACKEND_USER_IDS: z
    .string()
    .regex(/^\s*(\w+:\d+\s*(,\s*\w+:\d+\s*)*)?$/, "BACKEND_USER_IDS must look like admin:1,owner:2")
    .optional(),
  /** Backend id of the company the demo organisation accounts work for. */
  BACKEND_COMPANY_ID: z.preprocess((value) => value || undefined, z.coerce.number().int().positive().optional()),
  /** Sent as X-Settlement-Key when a system administrator confirms a payment or issues an invoice. */
  BACKEND_SETTLEMENT_KEY: z.preprocess((value) => value || undefined, z.string().optional()),
  /** Public origin of this app, e.g. https://uadmin.example.com. Vercel sets VERCEL_URL. */
  NEXTAUTH_URL: z.url().optional(),
  NEXTAUTH_SECRET: z.string().min(32, "NEXTAUTH_SECRET must be at least 32 characters"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "(env)"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${issues}`);
  }
  cached = parsed.data;
  return cached;
}

export function usesMockAuth() {
  const env = getServerEnv();
  if (env.APP_ENV === "production" || env.AUTH_MODE !== "mock" || !env.API_BASE_URL) return false;
  return ["localhost", "127.0.0.1", "[::1]"].includes(new URL(env.API_BASE_URL).hostname);
}
