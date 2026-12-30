import "server-only";

import { z } from "zod";

/**
 * Server-side environment, validated once on first use and at startup
 * (see `src/instrumentation.ts`). Nothing here is sent to the browser.
 */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  APP_ENV: z.enum(["dev", "staging", "production"]).default("dev"),
  /** Backend base URL including the version, e.g. https://api.example.com/api/v1. */
  // Not z.httpUrl(): it rejects localhost.
  API_BASE_URL: z.url({ protocol: /^https?$/ }).optional(),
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
