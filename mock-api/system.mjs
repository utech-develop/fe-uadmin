/**
 * `system/*` answers like the real service. The rest are proposed endpoints
 * for system administrators (overview, organisations, accounts, events, audit
 * log) and for the caller's own profile, as the prototype draws them; the real
 * backend has none of them yet (`docs/api/backend-contract.md`, "API đề
 * xuất"). All people are invented.
 */
import { randomInt } from "node:crypto";

import { conflict, fail, find, need, newId, now, oneOf, paged, pick } from "./http.mjs";

const DAY = 86_400_000;
const ZONE = 7 * 3_600_000;
const OTP_SECONDS = 120;
const ORG_ROLES = ["MANAGER", "OPERATOR", "GUIDE"];
const ROLE_NAMES = { OWNER: "Chủ tài khoản", MANAGER: "Quản lý", OPERATOR: "Điều hành", GUIDE: "Hướng dẫn viên" };
const SAMPLE_NAMES = ["admin", "owner", "manager", "operator", "guide", "personal", "newcompany"];
const VERIFIED = ["VERIFIED", "APPROVED"];

const at = (offset, time) => {
  const day = new Date(Date.now() + ZONE + offset * DAY).toISOString().slice(0, 10);
  return new Date(`${day}T${time}:00+07:00`).toISOString();
};
const vnDay = (value) => new Date(Date.parse(value) + ZONE).toISOString().slice(0, 10);
const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const invalid = (field, message) => fail(422, "Dữ liệu chưa hợp lệ", [{ field, message }]);

const SETTING_GROUPS = ["GENERAL", "QUOTA", "SMS", "BOOKING", "EXPLORE"];

export function seedSystem(db) {
  const extra = [
    [4, "huong-duong", "Du lịch Hướng Dương", "0401234599", "12 Bạch Đằng, Hải Châu, Đà Nẵng", "0900000400"],
    [5, "sao-viet", "Công ty Sự kiện Sao Việt", "0312345678", "45 Nguyễn Huệ, Quận 1, TP.HCM", "0900000500"],
    [6, "bien-xanh", "Du lịch Biển Xanh", "0146241912", "7 Trần Phú, Ba Đình, Hà Nội", "0900000700"],
    [7, "anh-sao", "Sự kiện Ánh Sao", "0139222079", "120 Lê Lợi, Quận 1, TP.HCM", "0900000710"],
    [8, "sunny", "Trung tâm Anh ngữ Sunny", "0156731772", "31 Lê Duẩn, Hải Châu, Đà Nẵng", "0900000720"],
    [9, "dong-duong", "Lữ hành Đông Dương", "0165351462", "8 Điện Biên Phủ, Hồng Bàng, Hải Phòng", "0900000730"],
    [10, "gio-moi", "Công ty TNHH Gió Mới", "0193075157", "56 Láng Hạ, Đống Đa, Hà Nội", "0900000740"],
    [11, "cuu-sinh-vien-bk", "Hội cựu sinh viên Bách khoa", "0118264035", "1 Đại Cồ Việt, Hà Nội", "0900000750"],
  ].map(([id, slug, name, taxCode, address, hotline]) => ({
    ...{ id, slug, name, taxCode, address, hotline, email: `${slug}@example.com`, logoUrl: null, description: null },
    ...{ verifyStatus: "VERIFIED", verifyNote: null },
  }));
  db.companies.push(...extra);
  db.documents.push(
    ...extra.flatMap(({ id }) =>
      ["BUSINESS_REG", "TRAVEL_LICENSE"].map((kind) => ({
        ...{ id: newId(), companyId: id, kind, status: "APPROVED", reviewNote: null },
        ...{ expiryDate: null, fileUrl: `https://files.example.com/${kind.toLowerCase()}.pdf` },
      })),
    ),
  );

  /** What administrators manage about a company, next to the profile it edits itself. */
  db.companyStates = new Map(
    [
      [1, "ACTIVE", null, 10_000, 6_820, at(-280, "09:00")],
      [2, "ACTIVE", null, 2_000, 0, at(-3, "15:50")],
      [3, "ACTIVE", null, 2_000, 0, at(-1, "10:15")],
      [4, "LOCKED", "Gửi SMS quảng cáo sai mục đích", 5_000, 4_980, at(-190, "08:20")],
      [5, "ACTIVE", null, 10_000, 3_105, at(-260, "14:00")],
      [6, "ACTIVE", null, 5_000, 1_284, at(-315, "09:30")],
      [7, "ACTIVE", null, 5_000, 2_960, at(-286, "10:05")],
      [8, "ACTIVE", null, 5_000, 3_412, at(-254, "15:40")],
      [9, "ACTIVE", null, 5_000, 847, at(-223, "08:50")],
      [10, "ACTIVE", null, 5_000, 2_215, at(-191, "11:15")],
      [11, "ACTIVE", null, 5_000, 1_630, at(-160, "16:25")],
    ].map(([id, status, lockReason, smsQuota, smsUsed, createdAt]) => [
      id,
      { status, lockReason, smsQuota, smsUsed, createdAt },
    ]),
  );

  // Ids 1 to 7 are the sample sign-in accounts of `src/mock-data/users.server.ts`.
  db.accounts = [
    [1, "Nghiêm Hải Đăng", "0900000001", "ADMIN", null, null, "ACTIVE", -340, at(0, "07:12")],
    [2, "Lê Minh Châu", "0900000101", "ORG", 1, "OWNER", "ACTIVE", -280, at(0, "07:57")],
    [3, "Phan Thị Ngọc", "0900000102", "ORG", 1, "MANAGER", "ACTIVE", -272, at(-1, "18:02")],
    [4, "Nguyễn Minh Tuấn", "0900000103", "ORG", 1, "OPERATOR", "ACTIVE", -250, at(0, "07:46")],
    [5, "Trần Thu Hà", "0900000104", "ORG", 1, "GUIDE", "ACTIVE", -230, at(0, "07:56")],
    [6, "Đỗ Quang Huy", "0900000106", "PERSONAL", null, null, "ACTIVE", -120, at(-2, "20:11")],
    [7, "Phạm Thu Hà", "0900000107", "ORG", 3, "OWNER", "ACTIVE", -1, at(-1, "10:20")],
    [11, "Phạm Quốc Bảo", "0900000002", "ADMIN", null, null, "ACTIVE", -340, at(-3, "08:30")],
    [12, "Hoàng Hải Yến", "0900000201", "ORG", 2, "OWNER", "ACTIVE", -3, at(-1, "09:40")],
    [13, "Bùi Văn Hiếu", "0900000202", "ORG", 2, "OPERATOR", "INVITED", -2, null],
    [14, "Vũ Thị Lan", "0900000401", "ORG", 4, "OWNER", "ACTIVE", -190, at(-60, "16:05")],
    [15, "Ngô Đức Giang", "0900000501", "ORG", 5, "OWNER", "ACTIVE", -260, at(-1, "17:05")],
    [16, "Đặng Thu Hạnh", "0900000502", "ORG", 5, "MANAGER", "ACTIVE", -200, at(-4, "11:26")],
    [17, "Lê Gia Bình", "0900000503", "ORG", 5, "GUIDE", "ACTIVE", -90, at(-12, "06:48")],
    [18, "Trần Ngọc Anh", "0900000601", "PERSONAL", null, null, "ACTIVE", -75, at(-6, "21:30")],
    [19, "Hoàng Minh Dũng", "0900000602", "PERSONAL", null, null, "LOCKED", -160, at(-35, "13:14")],
    [20, "Đỗ Hoài Thu", "0900000603", "PERSONAL", null, null, "INVITED", -5, null],
    [21, "Nguyễn Hải Long", "0900000701", "ORG", 6, "OWNER", "ACTIVE", -315, at(-2, "09:18")],
    [22, "Bùi Thu Giang", "0900000702", "ORG", 6, "OPERATOR", "ACTIVE", -240, at(-5, "14:33")],
    [23, "Trần Phương Quân", "0900000711", "ORG", 7, "OWNER", "ACTIVE", -286, at(-1, "15:47")],
    [24, "Phạm Gia Huy", "0900000712", "ORG", 7, "OPERATOR", "ACTIVE", -210, at(-8, "10:12")],
    [25, "Đỗ Ngọc Hoa", "0900000713", "ORG", 7, "GUIDE", "ACTIVE", -150, at(-9, "07:35")],
    [26, "Lý Thị Long", "0900000721", "ORG", 8, "OWNER", "ACTIVE", -254, at(0, "06:52")],
    [27, "Hoàng Minh Châu", "0900000722", "ORG", 8, "MANAGER", "ACTIVE", -230, at(-1, "13:20")],
    [28, "Vũ Quang Dũng", "0900000723", "ORG", 8, "GUIDE", "ACTIVE", -88, at(-3, "17:41")],
    [29, "Đặng Văn Hải", "0900000731", "ORG", 9, "OWNER", "ACTIVE", -223, at(-7, "08:09")],
    [30, "Lê Hoài An", "0900000732", "ORG", 9, "GUIDE", "ACTIVE", -130, at(-36, "05:58")],
    [31, "Ngô Khánh Quân", "0900000741", "ORG", 10, "OWNER", "ACTIVE", -191, at(-1, "11:03")],
    [32, "Nguyễn Thị Hạnh", "0900000742", "ORG", 10, "OPERATOR", "LOCKED", -170, at(-41, "16:27")],
    [33, "Trần Đức Hiếu", "0900000743", "ORG", 10, "GUIDE", "ACTIVE", -66, at(-4, "06:15")],
    [34, "Hồ Anh Tuấn", "0900000751", "ORG", 11, "OWNER", "ACTIVE", -160, at(-2, "19:22")],
    [35, "Bùi Minh Hà", "0900000752", "ORG", 11, "OPERATOR", "ACTIVE", -140, at(-6, "20:36")],
    [36, "Lý Thị Tâm", "0900000604", "PERSONAL", null, null, "ACTIVE", -98, at(-3, "18:54")],
    [37, "Phan Quốc Khánh", "0900000605", "PERSONAL", null, null, "ACTIVE", -47, at(-11, "12:08")],
  ].map(([id, fullName, phone, accountType, companyId, orgRole, status, created, lastLoginAt]) => ({
    ...{ id, fullName, phone, accountType, companyId, orgRole, status, lastLoginAt },
    email: SAMPLE_NAMES[id - 1] ? `${SAMPLE_NAMES[id - 1]}@example.com` : null,
    lockReason: status !== "LOCKED" ? null : companyId ? "Theo yêu cầu của chủ tài khoản" : "Tạo nhiều sự kiện rác",
    createdAt: at(created, "09:00"),
  }));
  // The first company has its own staff in `seed.mjs`; the others get their members.
  db.employees.push(
    ...db.accounts
      .filter((row) => row.companyId > 1)
      .map((row) => ({
        ...{ id: 100 + row.id, companyId: row.companyId, code: `NV${100 + row.id}`, fullName: row.fullName },
        ...{ accessRole: row.orgRole === "OWNER" ? "MANAGER" : row.orgRole, status: row.status },
        ...{ phone: row.phone, email: row.email, departmentId: null, positionId: null },
      })),
  );

  /** Events of the other companies and people, which only administrators see. */
  db.otherEvents = [
    ["SV-DN-0112", "Hội thảo đối tác miền Trung", 5, null, 6, 6, 210],
    ["SV-CAMP-20", "Trại tiếng Anh mùa đông", 5, null, -1, 1, 64],
    ["HD-NT-2211", "Nha Trang 4 ngày 3 đêm", 4, null, -70, -67, 46],
    ["GM-QN-0127", "Quy Nhơn 4 ngày 3 đêm – Đoàn Công ty Gió Mới", 10, null, 2, 5, 46],
    ["DD-HG-1511", "Hà Giang 3 ngày – Mùa hoa tam giác mạch", 9, null, -37, -35, 28],
    ["BK-K60-1212", "Họp mặt cựu sinh viên K60", 11, null, 18, 18, 330],
    ["BD-LS-0301", "Lý Sơn 3 ngày 2 đêm", 2, null, 12, 14, 28],
    ["CN-BV-0612", "Leo núi Ba Vì cuối tuần", null, 18, 3, 3, 12],
  ].map(([code, name, companyId, ownerUserId, first, last, participants], index) => ({
    ...{ id: 9001 + index, code, name, companyId, ownerUserId, participants, status: "ACTIVE" },
    startAt: at(first, "07:00"),
    endAt: at(last, "18:00"),
  }));

  /** Only some settings are stored, so the screen also shows its suggested values. */
  db.systemSettings = [
    ["sms_provider", "VIETTEL", "SMS"],
    ["sms_brandname", "OVENOTE", "SMS"],
    ["sms_monthly_quota", 50_000, "SMS"],
    ["otp_max_attempts", 5, "GENERAL"],
    ["organization_sms", 10_000, "QUOTA"],
  ].map(([key, value, settingGroup]) => ({
    ...{ id: newId(), key, value: JSON.stringify(value), settingGroup, isPublic: false },
  }));
  db.setting = (key, fallback) => JSON.parse(db.systemSettings.find((item) => item.key === key)?.value ?? fallback);
  db.smsUsed = 41_230;

  db.notifications = db.accounts
    .slice(0, 7)
    .flatMap(({ id }) => [
      ...(id === 1
        ? [
            [
              id,
              "SYSTEM",
              "Hồ sơ mới chờ duyệt",
              "Biển Đông Tour vừa gửi hồ sơ xác minh.",
              "/admin/organizations",
              0,
              null,
            ],
          ]
        : []),
      [id, "SYSTEM", "Bảo trì hệ thống", "Hệ thống bảo trì từ 23:00 đến 23:30 tối nay.", null, -1, null],
      [
        id,
        "SYSTEM",
        "Chào mừng đến Ovenote",
        "Cập nhật hồ sơ để bắt đầu sử dụng.",
        "/account/profile",
        -20,
        at(-20, "10:00"),
      ],
    ])
    .map(([userId, category, title, body, linkUrl, day, readAt]) => ({
      ...{ id: newId(), userId, channel: "APP", category, title, body, linkUrl, createdAt: at(day, "06:30"), readAt },
    }));
  db.loginLocks = [{ phone: "0987654321", lockedAt: at(-1, "22:31"), attempts: 5 }];

  db.audit = [
    [at(0, "07:57"), 2, "NOTIFICATION", "Gửi thông báo", "“Bạn chưa điểm danh tại Văn Miếu.” · 6 người"],
    [at(0, "07:12"), 1, "AUTH", "Đăng nhập", "Trình duyệt Chrome, Hà Nội"],
    [at(0, "06:05"), null, "SYSTEM", "Cảnh báo hạn mức SMS", "Đã dùng 82% hạn mức tháng này"],
    [at(-1, "22:31"), null, "AUTH", "Khoá tạm đăng nhập", "098****321 · nhập sai OTP 5 lần"],
    [at(-1, "17:05"), 15, "DATA", "Nhập người tham gia", "Hội thảo đối tác miền Trung · 210 người"],
    [at(-2, "14:10"), 2, "ACCOUNT", "Mời thành viên", "Bùi Ngọc Hoa · Hướng dẫn viên"],
    [at(-3, "15:50"), 12, "ACCOUNT", "Đăng ký tổ chức", "Công ty Biển Đông Tour · chờ duyệt"],
    [at(-3, "08:30"), 11, "SETTING", "Đổi cài đặt", "Thời hạn mã OTP: 3 → 5 phút"],
    [at(-5, "10:12"), 1, "ACCOUNT", "Thêm tài khoản", "Đỗ Hoài Thu · Cá nhân"],
    [at(-6, "21:30"), 18, "AUTH", "Đăng nhập", "Ứng dụng di động, Hà Nội"],
    [at(-9, "09:18"), 3, "DATA", "Xuất danh sách nhân viên", "Công ty Du lịch Xanh Travel · 9 người"],
    [at(-14, "16:44"), 16, "NOTIFICATION", "Hẹn giờ nhắc nhở", "Trại tiếng Anh mùa đông · 64 người"],
    [at(-34, "09:02"), 1, "ACCOUNT", "Khoá tài khoản", "Hoàng Minh Dũng · Tạo nhiều sự kiện rác"],
    [at(-58, "14:25"), 1, "ACCOUNT", "Khoá tổ chức", "Du lịch Hướng Dương · Gửi SMS quảng cáo sai mục đích"],
  ].map(([time, actorId, kind, action, detail], index) => ({ id: index + 1, at: time, actorId, kind, action, detail }));
  /** Records what somebody did. `subjectId` also shows the entry on that account's page. */
  db.log = (actorId, kind, action, detail, subjectId = null) =>
    db.audit.unshift({ id: newId(), at: now(), actorId: Number(actorId) || null, kind, action, detail, subjectId });
}

export function systemRoutes(db) {
  const phoneChanges = new Map();

  const accounts = () => db.accounts;
  const account = (id) => find(accounts(), id, "Account");
  const phoneTaken = (phone, exceptId) => accounts().some((row) => row.phone === phone && row.id !== exceptId);
  const stateOf = (company) => {
    if (!db.companyStates.has(company.id)) {
      const smsQuota = db.setting("organization_sms", "10000");
      db.companyStates.set(company.id, { status: "ACTIVE", lockReason: null, smsQuota, smsUsed: 0, createdAt: now() });
    }
    return db.companyStates.get(company.id);
  };
  const companyName = (id) => db.companies.find((item) => item.id === id)?.name ?? null;

  const events = () =>
    [
      ...db.events.map((item) => ({
        ...item,
        participants: db.participants.filter((person) => person.eventId === item.id).length,
      })),
      ...db.otherEvents,
    ].map((item) => ({
      ...pick(item, "id", "code", "name", "startAt", "endAt", "status", "participants", "companyId"),
      ownerUserId: item.companyId ? null : item.ownerUserId,
      ownerName: companyName(item.companyId) ?? accounts().find((row) => row.id === item.ownerUserId)?.fullName ?? null,
    }));
  const accountView = (row) => ({
    ...row,
    companyName: companyName(row.companyId),
    events: row.accountType === "PERSONAL" ? events().filter((item) => item.ownerUserId === row.id).length : null,
  });
  const auditView = (row) => ({
    ...pick(row, "id", "at", "actorId", "kind", "action", "detail"),
    actorName: accounts().find((item) => item.id === row.actorId)?.fullName ?? null,
  });
  const unreadOf = (query) =>
    db.notifications.filter((item) => item.userId === Number(query.get("actorUserId")) && item.readAt === null);
  const audit = () => [...db.audit].sort((a, b) => b.at.localeCompare(a.at));
  const organizationView = (company) => {
    const members = accounts().filter((row) => row.companyId === company.id);
    const owner = members.find((row) => row.orgRole === "OWNER");
    return {
      ...pick(company, "id", "name", "taxCode", "logoUrl", "verifyStatus"),
      ...stateOf(company),
      ...{ ownerId: owner?.id ?? null, ownerName: owner?.fullName ?? null, ownerPhone: owner?.phone ?? null },
      members: members.length,
      events: events().filter((item) => item.companyId === company.id).length,
    };
  };
  const notSelf = (row, body) => {
    if (row.id === Number(body.actorUserId)) fail(422, "Không thể tự đổi quyền hoặc khoá tài khoản của mình");
  };
  const reasonOf = (body) => String(body.reason ?? "").trim() || invalid("reason", "Cần nhập lý do");
  const validPhone = (phone, field = "phone") =>
    /^0\d{9}$/.test(phone ?? "") || invalid(field, "Số điện thoại chưa đúng");

  const profileView = (row) => ({
    ...pick(row, "id", "fullName", "phone", "email", "accountType", "orgRole", "createdAt"),
    companyName: companyName(row.companyId),
  });

  return {
    "GET admin/overview": () => {
      const list = db.companies.map(organizationView);
      const people = accounts();
      const today = vnDay(now());
      const open = events().filter((item) => item.status !== "CANCELLED" && (item.endAt ?? "") >= now());
      return {
        organizations: {
          total: list.length,
          active: list.filter((item) => item.status === "ACTIVE" && VERIFIED.includes(item.verifyStatus)).length,
          pending: list.filter((item) => item.verifyStatus === "PENDING").length,
        },
        accounts: {
          personal: people.filter((row) => row.accountType === "PERSONAL").length,
          members: people.filter((row) => row.accountType === "ORG").length,
        },
        events: {
          open: open.length,
          live: open.filter((item) => item.startAt <= now()).length,
          checkInsToday: db.attendance.filter((row) => row.checkedAt && vnDay(row.checkedAt) === today).length,
        },
        sms: { used: db.smsUsed, quota: db.setting("sms_monthly_quota", "50000") },
        pendingOrganizations: list
          .filter((item) => item.verifyStatus === "PENDING")
          .map((item) => pick(item, "id", "name", "taxCode", "createdAt")),
        loginLocks: db.loginLocks,
        recentActivity: audit().slice(0, 6).map(auditView),
      };
    },

    "GET admin/organizations": ({ query }) => paged(db.companies.map(organizationView), query),
    "GET admin/organizations/:id": ({ id }) => organizationView(find(db.companies, id, "Company")),
    /** Added by an administrator, so it is verified at once. */
    "POST admin/organizations": ({ body }) => {
      need(body, "name", "taxCode", "ownerName", "ownerPhone");
      validPhone(body.ownerPhone, "ownerPhone");
      if (db.companies.some((item) => item.taxCode === body.taxCode))
        invalid("taxCode", "Mã số thuế này đã có tổ chức.");
      if (phoneTaken(body.ownerPhone)) invalid("ownerPhone", "Số này đã có tài khoản.");
      const id = newId();
      const company = {
        ...{ id, slug: `to-chuc-${id}`, logoUrl: null, description: null, hotline: null },
        ...pick(body, "name", "taxCode", "email", "address"),
        ...{ verifyStatus: "VERIFIED", verifyNote: null },
      };
      db.companies.push(company);
      stateOf(company);
      db.accounts.push({
        ...{ id: newId(), fullName: body.ownerName, phone: body.ownerPhone, email: body.email ?? null },
        ...{ accountType: "ORG", companyId: id, orgRole: "OWNER", status: "INVITED", lockReason: null },
        ...{ createdAt: now(), lastLoginAt: null },
      });
      db.log(body.actorUserId, "ACCOUNT", "Thêm tổ chức", `${company.name} · duyệt ngay`);
      return { id };
    },
    "PATCH admin/organizations/:id/status": ({ id, body }) => {
      const company = find(db.companies, id, "Company");
      oneOf(body.status, ["ACTIVE", "LOCKED"], "status");
      const lockReason = body.status === "LOCKED" ? reasonOf(body) : null;
      Object.assign(stateOf(company), { status: body.status, lockReason });
      const action = lockReason ? "Khoá tổ chức" : "Mở khoá tổ chức";
      db.log(body.actorUserId, "ACCOUNT", action, [company.name, lockReason].filter(Boolean).join(" · "));
      return { id: company.id };
    },
    "PATCH admin/organizations/:id/sms-quota": ({ id, body }) => {
      const company = find(db.companies, id, "Company");
      if (!integer(body.smsQuota, 0, 10_000_000)) invalid("smsQuota", "Hạn mức chưa hợp lệ");
      const state = stateOf(company);
      db.log(
        body.actorUserId,
        "SETTING",
        "Đổi hạn mức SMS",
        `${company.name} · ${state.smsQuota} → ${body.smsQuota} tin`,
      );
      state.smsQuota = body.smsQuota;
      return { id: company.id };
    },

    "GET admin/accounts": ({ query }) => paged(accounts().map(accountView), query),
    "GET admin/accounts/:id": ({ id, query }) => {
      const row = account(id);
      return {
        ...accountView(row),
        isSelf: row.id === Number(query.get("actorUserId")),
        ownEvents: row.accountType === "PERSONAL" ? events().filter((item) => item.ownerUserId === row.id) : [],
        activity: audit()
          .filter((item) => item.actorId === row.id || item.subjectId === row.id)
          .slice(0, 20)
          .map(auditView),
      };
    },
    "POST admin/accounts": ({ body }) => {
      need(body, "fullName", "phone", "accountType");
      validPhone(body.phone);
      oneOf(body.accountType, ["PERSONAL", "ORG", "ADMIN"], "account type");
      if (phoneTaken(body.phone)) invalid("phone", "Số này đã có tài khoản.");
      const isOrg = body.accountType === "ORG";
      if (isOrg) {
        need(body, "companyId", "orgRole");
        oneOf(body.orgRole, ORG_ROLES, "role");
        const company = find(db.companies, body.companyId, "Company");
        if (stateOf(company).status === "LOCKED") invalid("companyId", "Tổ chức này đang bị khoá.");
      }
      const row = {
        ...{ id: newId(), fullName: body.fullName, phone: body.phone, email: null, accountType: body.accountType },
        ...{ companyId: isOrg ? Number(body.companyId) : null, orgRole: isOrg ? body.orgRole : null },
        ...{ status: "INVITED", lockReason: null, createdAt: now(), lastLoginAt: null },
      };
      db.accounts.push(row);
      const kind = isOrg ? ROLE_NAMES[row.orgRole] : row.accountType === "ADMIN" ? "Quản trị hệ thống" : "Cá nhân";
      const sent = body.sendInvitation ? " · đã gửi lời mời" : "";
      db.log(body.actorUserId, "ACCOUNT", "Thêm tài khoản", `${row.fullName} · ${kind}${sent}`, row.id);
      return { id: row.id };
    },
    "PATCH admin/accounts/:id/status": ({ id, body }) => {
      const row = account(id);
      oneOf(body.status, ["ACTIVE", "LOCKED"], "status");
      notSelf(row, body);
      const lockReason = body.status === "LOCKED" ? reasonOf(body) : null;
      // Somebody who never signed in goes back to waiting for activation.
      const status = body.status === "ACTIVE" && !row.lastLoginAt ? "INVITED" : body.status;
      Object.assign(row, { status, lockReason });
      const action = lockReason ? "Khoá tài khoản" : "Mở khoá tài khoản";
      db.log(body.actorUserId, "ACCOUNT", action, [row.fullName, lockReason].filter(Boolean).join(" · "), row.id);
      return { id: row.id };
    },
    "PATCH admin/accounts/:id/type": ({ id, body }) => {
      const row = account(id);
      oneOf(body.accountType, ["ADMIN", "PERSONAL"], "account type");
      notSelf(row, body);
      if (!["ADMIN", "PERSONAL"].includes(row.accountType)) fail(422, "Không đổi được loại của tài khoản này");
      row.accountType = body.accountType;
      const action = body.accountType === "ADMIN" ? "Cấp quyền quản trị" : "Gỡ quyền quản trị";
      db.log(body.actorUserId, "ACCOUNT", action, row.fullName, row.id);
      return { id: row.id };
    },
    "POST admin/accounts/:id/invitation": ({ id, body }) => {
      const row = account(id);
      if (row.status !== "INVITED") fail(422, "Tài khoản này đã kích hoạt");
      db.log(body.actorUserId, "ACCOUNT", "Gửi lại lời mời", row.fullName, row.id);
      return { id: row.id };
    },

    "GET admin/events": ({ query }) => paged(events(), query),
    "GET admin/audit-log": ({ query }) => paged(audit().map(auditView), query),

    "GET system/admin/settings": () => db.systemSettings,
    // Like the real service: any key, no check of the value beyond "is it JSON".
    "PUT system/admin/settings/:key": ({ key, body }) => {
      need(body, "value", "settingGroup");
      let value;
      try {
        value = JSON.parse(body.value);
      } catch {
        fail(400, "Giá trị cài đặt phải là JSON hợp lệ hoặc nhóm cài đặt không hợp lệ");
      }
      if (!SETTING_GROUPS.includes(body.settingGroup)) {
        fail(400, "Giá trị cài đặt phải là JSON hợp lệ hoặc nhóm cài đặt không hợp lệ");
      }
      let row = db.systemSettings.find((item) => item.key === key);
      if (!row) db.systemSettings.push((row = { id: newId(), key }));
      Object.assign(row, {
        ...{ value: JSON.stringify(value), settingGroup: body.settingGroup, isPublic: Boolean(body.isPublic) },
      });
      db.log(null, "SETTING", "Đổi cài đặt", `${key}: ${row.value}`);
      return row;
    },

    "GET system/notifications": ({ query }) =>
      paged(
        db.notifications
          .filter((item) => item.userId === Number(query.get("actorUserId")))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        query,
      ).map(({ userId: _, ...item }) => item),
    "GET system/notifications/unread-count": ({ query }) => ({ unread: unreadOf(query).length }),
    "POST system/notifications/read-all": ({ query }) => {
      const rows = unreadOf(query);
      for (const row of rows) row.readAt = now();
      return { updated: rows.length };
    },
    "POST system/admin/notifications": ({ body }) => {
      need(body, "userId", "category", "body");
      const row = {
        ...{ id: newId(), userId: account(body.userId).id, channel: "APP" },
        ...pick(body, "category", "title", "body", "linkUrl"),
        ...{ createdAt: now(), readAt: null },
      };
      db.notifications.push(row);
      const { userId: _, ...item } = row;
      return item;
    },
    "PATCH system/notifications/:id/read": ({ id, query }) => {
      const row = db.notifications.find(
        (item) => item.id === Number(id) && item.userId === Number(query.get("actorUserId")),
      );
      if (row) row.readAt ??= now();
      return Boolean(row);
    },

    "GET users/me": ({ query }) => profileView(account(query.get("actorUserId"))),
    "PATCH users/me": ({ body }) => {
      need(body, "fullName");
      const row = account(body.actorUserId);
      row.fullName = String(body.fullName).trim().slice(0, 100);
      db.log(row.id, "ACCOUNT", "Đổi họ tên", row.fullName);
      return profileView(row);
    },
    /** `developmentCode` stands in for the SMS; the real service must never return it. */
    "POST users/me/phone": ({ body }) => {
      const row = account(body.actorUserId);
      validPhone(body.phone);
      if (body.phone === row.phone) invalid("phone", "Đây là số bạn đang dùng.");
      if (phoneTaken(body.phone, row.id)) invalid("phone", "Số này đã dùng cho tài khoản khác.");
      const code = String(randomInt(1_000_000)).padStart(6, "0");
      phoneChanges.set(row.id, { phone: body.phone, code, attempts: 0, expiresAt: Date.now() + OTP_SECONDS * 1000 });
      return { expiresInSeconds: OTP_SECONDS, developmentCode: code };
    },
    "POST users/me/phone/confirmation": ({ body }) => {
      const row = account(body.actorUserId);
      const change = phoneChanges.get(row.id);
      if (!change || change.expiresAt <= Date.now()) invalid("code", "Mã đã hết hạn. Hãy gửi mã mới.");
      if (change.code !== body.code) {
        change.attempts += 1;
        if (change.attempts >= db.setting("otp_max_attempts", "5")) phoneChanges.delete(row.id);
        invalid("code", "Mã chưa đúng.");
      }
      phoneChanges.delete(row.id);
      if (phoneTaken(change.phone, row.id)) conflict();
      row.phone = change.phone;
      db.log(row.id, "ACCOUNT", "Đổi số điện thoại", `${change.phone.slice(0, 3)}****${change.phone.slice(-3)}`);
      return profileView(row);
    },
  };
}
