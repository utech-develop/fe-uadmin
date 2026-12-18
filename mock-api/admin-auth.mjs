import { randomInt, randomUUID } from "node:crypto";
import { fail } from "./http.mjs";

export function adminAuthRoutes() {
  const account = { id: 1, phone: "0900000001", fullName: "Quản trị mẫu", accountType: "ADMIN" };
  const sessions = new Map();
  let challenge;
  return {
    "POST auth/admin/otp": ({ body }) => {
      if (body.phone !== account.phone) fail(400, "Số điện thoại mẫu không hợp lệ");
      const code = String(randomInt(1000000)).padStart(6, "0");
      challenge = { code, expiresAt: Date.now() + 120000 };
      return { expiresInSeconds: 120, developmentCode: code };
    },
    "POST auth/admin/verify": ({ body }) => {
      if (
        body.platform !== "WEB" ||
        body.phone !== account.phone ||
        !challenge ||
        body.code !== challenge.code ||
        challenge.expiresAt <= Date.now()
      )
        fail(401, "Mã xác thực không hợp lệ");
      challenge = undefined;
      const accessToken = randomUUID();
      const refreshToken = randomUUID();
      sessions.set(refreshToken, { accessToken, expiresAt: Date.now() + 3600000 });
      return { account, tokenType: "Bearer", accessToken, refreshToken, expiresIn: 3600 };
    },
    "GET auth/admin/me": ({ request }) => {
      const valid = [...sessions.values()].some(
        ({ accessToken, expiresAt }) =>
          request.headers.authorization === `Bearer ${accessToken}` && Date.now() < expiresAt,
      );
      if (!valid) fail(401, "Phiên không hợp lệ");
      return account;
    },
    "POST auth/admin/session/logout": ({ body }) => {
      sessions.delete(body.refreshToken);
    },
  };
}
