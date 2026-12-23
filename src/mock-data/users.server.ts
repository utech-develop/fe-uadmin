import "server-only";

/**
 * Accounts that can sign in while there is no backend. Server only: the
 * passwords must never reach the browser bundle.
 */
export type MockUser = {
  id: string;
  /** Id this account uses in the backend. `BACKEND_USER_IDS` overrides it. */
  backendUserId: number;
  /** Company of this account in the backend, when it is not the sample company. */
  backendCompanyId?: number;
  username: string;
  password: string;
  name: string;
  email: string;
  accountType: "admin" | "org" | "personal" | "sale";
  organization: { id: string; name: string } | null;
  orgRole: "owner" | "manager" | "operator" | "guide" | null;
  permissions: string[];
};

/** Shared by every demo account. Never a real credential. */
export const MOCK_PASSWORD = "Demo@12345";

/** The only reset token the forgot-password flow issues (there is no email). */
export const MOCK_RESET_TOKEN = "mock-reset-token";

/** What each role may do, as described in the prototype. The backend will own this table. */
const GUIDE = [
  "overview:read",
  "event:read",
  "checkin:update",
  "notification:read",
  "staff:read",
  "attendance:read",
  "schedule:read",
  "organization:read",
];
const OPERATOR = [
  ...GUIDE,
  "event:create",
  "event:update",
  "notification:send",
  "stats:read",
  "tour:read",
  "tour:manage",
  "booking:manage",
];
const MANAGER = [...OPERATOR, "staff:manage", "attendance:manage", "organization:manage", "billing:read"];
const OWNER = [...MANAGER, "billing:manage"];
const PERSONAL = [
  "overview:read",
  "event:read",
  "event:create",
  "event:update",
  "checkin:update",
  "notification:read",
  "notification:send",
];
const SYSTEM_ADMIN = [
  "system.overview:read",
  "system.organization:read",
  "system.organization:manage",
  "system.account:read",
  "system.account:manage",
  "system.event:read",
  "system.audit:read",
  "system.setting:manage",
  "system.tour:review",
  "system.guide:manage",
  "system.billing:manage",
];

/** Company of the organisation accounts in the backend. `BACKEND_COMPANY_ID` overrides it. */
export const MOCK_COMPANY_ID = 1;

const XANH_TRAVEL = { id: "o1", name: "Công ty Du lịch Xanh Travel" };

/** A sign-up waiting for its phone to be confirmed. */
export type PendingSignup = {
  kind: "org" | "sale";
  invite: string;
  fullName: string;
  phone: string;
  email: string;
  companyName: string;
  companyTypes: string[];
  code: string;
  expiresAt: number;
  attempts: number;
};

type UserStore = {
  users: MockUser[];
  /** reset token → user id */
  resetTokens: Map<string, string>;
  /** phone → sign-up waiting for its code */
  signups: Map<string, PendingSignup>;
  /** one-time sign-in token issued right after sign-up → user id */
  signinTokens: Map<string, { userId: string; expiresAt: number }>;
};

function createStore(): UserStore {
  const org = { accountType: "org", organization: XANH_TRAVEL, password: MOCK_PASSWORD } as const;
  const single = { organization: null, orgRole: null, password: MOCK_PASSWORD } as const;
  return {
    users: [
      {
        ...single,
        id: "u1",
        backendUserId: 1,
        username: "admin",
        name: "Nghiêm Hải Đăng",
        email: "admin@example.com",
        accountType: "admin",
        permissions: SYSTEM_ADMIN,
      },
      {
        ...org,
        id: "u2",
        backendUserId: 2,
        username: "owner",
        name: "Lê Minh Châu",
        email: "owner@example.com",
        orgRole: "owner",
        permissions: OWNER,
      },
      {
        ...org,
        id: "u30",
        backendUserId: 3,
        username: "manager",
        name: "Phan Thị Ngọc",
        email: "manager@example.com",
        orgRole: "manager",
        permissions: MANAGER,
      },
      {
        ...org,
        id: "u31",
        backendUserId: 4,
        username: "operator",
        name: "Nguyễn Minh Tuấn",
        email: "operator@example.com",
        orgRole: "operator",
        permissions: OPERATOR,
      },
      {
        ...org,
        id: "u32",
        backendUserId: 5,
        username: "guide",
        name: "Trần Thu Hà",
        email: "guide@example.com",
        orgRole: "guide",
        permissions: GUIDE,
      },
      {
        ...single,
        id: "u4",
        backendUserId: 6,
        username: "personal",
        name: "Đỗ Quang Huy",
        email: "personal@example.com",
        accountType: "personal",
        permissions: PERSONAL,
      },
      {
        // Signed up yesterday and has not verified the company yet (mock-api/verification.mjs).
        ...org,
        id: "u5",
        backendUserId: 7,
        backendCompanyId: 3,
        username: "newcompany",
        name: "Phạm Thu Hà",
        email: "ha.pham@example.com",
        organization: { id: "o3", name: "Sen Vàng Travel" },
        orgRole: "owner",
        permissions: OWNER,
      },
    ],
    resetTokens: new Map(),
    signups: new Map(),
    signinTokens: new Map(),
  };
}

// On globalThis so the auth route and server actions share one copy, and a
// changed password survives hot reload. It resets when the server restarts.
const globalForUsers = globalThis as unknown as { __mockUsersV2?: UserStore };

export const mockUserStore: UserStore = (globalForUsers.__mockUsersV2 ??= createStore());

/** Adds a sales partner or company owner. The password is random: they sign in with a one-time token. */
export function addSignedUpUser(
  signup: PendingSignup,
  backend: { userId: number; companyId: number | null },
): MockUser {
  const user: MockUser = {
    id: `u${backend.userId}`,
    backendUserId: backend.userId,
    backendCompanyId: backend.companyId ?? undefined,
    username: signup.phone,
    password: crypto.randomUUID(),
    name: signup.fullName,
    email: signup.email,
    accountType: signup.kind,
    organization: signup.kind === "org" ? { id: "o" + backend.companyId, name: signup.companyName } : null,
    orgRole: signup.kind === "org" ? "owner" : null,
    permissions: signup.kind === "org" ? OWNER : ["overview:read", "sale:read"],
  };
  mockUserStore.users.push(user);
  return user;
}

/** Usernames for the hint on the login page. */
export const MOCK_USERNAMES = mockUserStore.users.map((user) => user.username);
