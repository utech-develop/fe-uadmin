"use server";

import { MOCK_RESET_TOKEN, mockUserStore } from "@/mock-data/users.server";
import { usesMockAuth } from "@/shared/config/env.server";
import { getCurrentUser } from "@/shared/auth/session.server";

/**
 * Password flows against the mock accounts (`src/mock-data/users.server.ts`).
 * They run on the server so the passwords never reach the browser. Changes
 * last until the server restarts.
 */
export type AuthActionResult =
  { ok: true } | { ok: false; code: "UNAUTHORIZED" | "INVALID_RESET_TOKEN" | "WRONG_CURRENT_PASSWORD" };

function isText(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 200;
}

export async function forgotPasswordAction(email: unknown): Promise<AuthActionResult> {
  if (!usesMockAuth()) return { ok: false, code: "UNAUTHORIZED" };
  const user = isText(email) ? mockUserStore.users.find((item) => item.email === email) : undefined;
  // Same answer whether or not the email exists, so accounts cannot be enumerated.
  if (user) mockUserStore.resetTokens.set(MOCK_RESET_TOKEN, user.id);
  return { ok: true };
}

export async function resetPasswordAction(token: unknown, password: unknown): Promise<AuthActionResult> {
  if (!usesMockAuth()) return { ok: false, code: "UNAUTHORIZED" };
  const userId = isText(token) ? mockUserStore.resetTokens.get(token) : undefined;
  const user = mockUserStore.users.find((item) => item.id === userId);
  if (!isText(token) || !user || !isText(password)) return { ok: false, code: "INVALID_RESET_TOKEN" };
  user.password = password;
  mockUserStore.resetTokens.delete(token);
  return { ok: true };
}

export async function changePasswordAction(currentPassword: unknown, newPassword: unknown): Promise<AuthActionResult> {
  if (!usesMockAuth()) return { ok: false, code: "UNAUTHORIZED" };
  const current = await getCurrentUser();
  const user = current && mockUserStore.users.find((item) => item.id === current.id);
  if (!user) return { ok: false, code: "UNAUTHORIZED" };
  if (currentPassword !== user.password || !isText(newPassword)) return { ok: false, code: "WRONG_CURRENT_PASSWORD" };
  user.password = newPassword;
  return { ok: true };
}
