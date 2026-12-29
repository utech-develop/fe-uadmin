/**
 * Sign-in and sign-up by phone code, with the paths, bodies and messages of the
 * real backend. The one difference: accounts carry `companyId`, which the real
 * backend does not send yet (`docs/api/backend-contract.md`).
 */
import { randomInt, randomUUID } from "node:crypto";

import { conflict, fail, find, need, newId, now, oneOf } from "./http.mjs";
import { slugOf } from "./verification.mjs";

const OTP_SECONDS = 120;
const MAX_ATTEMPTS = 5;
const COMPANY_TYPES = ["TRAVEL_DOMESTIC", "TRAVEL_INTL", "AGENCY", "EVENT", "OTHER"];
const WRONG_CODE = "Mã chưa đúng. Kiểm tra lại tin nhắn hoặc bấm Gửi lại mã.";

const newCode = () => ({
  code: String(randomInt(1_000_000)).padStart(6, "0"),
  expiresAt: Date.now() + OTP_SECONDS * 1000,
  attempts: 0,
});

/** Type of an account as the backend names it. Members other than the owner have no account there. */
function accountType(row) {
  if (row.accountType === "ADMIN") return "SUPER_ADMIN";
  if (row.accountType === "PERSONAL") return "INDIVIDUAL";
  return row.orgRole === "OWNER" ? "BUSINESS_OWNER" : null;
}

const view = (row) => ({
  ...{ id: row.id, phone: row.phone, fullName: row.fullName },
  ...{ accountType: accountType(row), companyId: row.companyId },
});

export function adminAuthRoutes(db) {
  const challenges = new Map();
  const signups = new Map();
  const sessions = new Map();
  const accountOf = (phone) =>
    db.accounts.find((row) => row.phone === phone && row.status === "ACTIVE" && accountType(row)) ??
    fail(401, "Invalid credentials");
  const phoneFree = (phone) => {
    if (db.accounts.some((row) => row.phone === phone)) fail(422, "Số này đã có tài khoản. Chọn Đăng nhập ở trên.");
  };

  const openSession = (row) => {
    const accessToken = randomUUID();
    const refreshToken = randomUUID();
    sessions.set(refreshToken, { accessToken, accountId: row.id, expiresAt: Date.now() + 3_600_000 });
    return { account: view(row), tokenType: "Bearer", accessToken, refreshToken, expiresIn: 3600 };
  };

  return {
    "POST auth/admin/otp": ({ body }) => {
      accountOf(body.phone);
      const challenge = newCode();
      challenges.set(body.phone, challenge);
      return { expiresInSeconds: OTP_SECONDS, developmentCode: challenge.code };
    },
    "POST auth/admin/verify": ({ body }) => {
      const row = accountOf(body.phone);
      const challenge = challenges.get(row.phone);
      if (!challenge || challenge.expiresAt <= Date.now() || challenge.attempts >= MAX_ATTEMPTS)
        fail(401, "Invalid credentials");
      if (body.platform !== "WEB" || body.code !== challenge.code) {
        challenge.attempts += 1;
        fail(401, "Invalid credentials");
      }
      challenges.delete(row.phone);
      row.lastLoginAt = now();
      return openSession(row);
    },
    /** A refresh token works once: the answer carries the next one. */
    "POST auth/admin/session/refresh": ({ body }) => {
      const session = sessions.get(body.refreshToken) ?? fail(401, "Invalid credentials");
      sessions.delete(body.refreshToken);
      const row = db.accounts.find((item) => item.id === session.accountId && item.status === "ACTIVE");
      return openSession(row ?? fail(401, "Invalid credentials"));
    },
    "GET auth/admin/me": ({ request }) => {
      const session = [...sessions.values()].find(
        ({ accessToken, expiresAt }) =>
          request.headers.authorization === `Bearer ${accessToken}` && Date.now() < expiresAt,
      );
      if (!session) fail(401, "Phiên không hợp lệ");
      return view(find(db.accounts, session.accountId, "Account"));
    },
    "POST auth/admin/session/logout": ({ body }) => {
      sessions.delete(body.refreshToken);
    },

    "POST signups": ({ body }) => {
      need(body, "accountType", "fullName", "phone", "email", "termsAccepted");
      oneOf(body.accountType, ["BUSINESS_OWNER", "INDIVIDUAL"], "account type");
      if (body.accountType === "BUSINESS_OWNER") {
        if (!body.companyName) fail(422, "Nhập tên doanh nghiệp.");
        if (!COMPANY_TYPES.includes(body.companyType)) fail(422, "Chọn loại hình doanh nghiệp.");
      } else if (body.inviteCode && body.inviteCode !== "XANH24")
        fail(422, "Không tìm thấy doanh nghiệp có mã này. Để trống nếu chưa có mã.");
      if (body.termsAccepted !== true) fail(422, "Bạn cần đồng ý với điều khoản sử dụng.");
      phoneFree(body.phone);
      // A new request replaces the one still waiting for its code.
      for (const [id, item] of signups) if (item.phone === body.phone) signups.delete(id);
      const signupId = newId();
      const signup = { ...body, ...newCode() };
      signups.set(signupId, signup);
      return { signupId, otpExpiresInSeconds: OTP_SECONDS, otpChannels: ["EMAIL"], developmentCode: signup.code };
    },
    "POST signups/:id/confirm": ({ id, body }) => {
      const signup = signups.get(Number(id)) ?? fail(422, "Đơn đăng ký không tồn tại hoặc đã hết hạn.");
      if (signup.expiresAt <= Date.now() || signup.attempts >= MAX_ATTEMPTS) fail(422, WRONG_CODE);
      if (body.code !== signup.code) {
        signup.attempts += 1;
        fail(422, WRONG_CODE);
      }
      phoneFree(signup.phone);
      if (db.accounts.some((row) => row.email === signup.email)) conflict();
      signups.delete(Number(id));
      const isBusiness = signup.accountType === "BUSINESS_OWNER";
      let companyId = null;
      if (isBusiness) {
        const company = {
          ...{ id: newId(), slug: `${slugOf(signup.companyName)}-${Date.now() % 10000}`, name: signup.companyName },
          ...{ taxCode: null, hotline: null, email: signup.email, address: null, logoUrl: null, description: null },
          ...{ verifyStatus: "UNVERIFIED", verifyNote: null, companyType: signup.companyType },
        };
        db.companies.push(company);
        companyId = company.id;
        db.employees.push({
          ...{
            id: newId(),
            companyId,
            code: "OWNER",
            fullName: signup.fullName,
            accessRole: "OWNER",
            status: "ACTIVE",
          },
          ...{ phone: signup.phone, email: signup.email, departmentId: null, positionId: null },
        });
      }
      const userId = newId();
      db.accounts.push({
        ...{ id: userId, fullName: signup.fullName, phone: signup.phone, email: signup.email, companyId },
        ...{ accountType: isBusiness ? "ORG" : "PERSONAL", orgRole: isBusiness ? "OWNER" : null },
        ...{ status: "ACTIVE", lockReason: null, createdAt: now(), lastLoginAt: null },
      });
      return { userId, companyId, accountType: signup.accountType };
    },
  };
}
