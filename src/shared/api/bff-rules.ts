// Server-only authentication endpoints. Never expose them through the browser BFF.
export const ADMIN_AUTH_PATHS = {
  requestOtp: "auth/admin/otp",
  verifyOtp: "auth/admin/verify",
  logout: "auth/admin/session/logout",
  me: "auth/admin/me",
} as const;
