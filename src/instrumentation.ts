/**
 * Runs once when a Next.js server instance starts. Validates env, so a
 * misconfigured deployment fails at boot, not on first request.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { getServerEnv } = await import("@/shared/config/env.server");
  getServerEnv();
}
