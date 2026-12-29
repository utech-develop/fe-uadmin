import { randomUUID } from "node:crypto";
import { inflateRawSync } from "node:zlib";

import { conflict, dateTimes, fail, find, need, newId, now, oneOf, paged, pick } from "./http.mjs";
import { roundOf } from "./verification.mjs";

/** First sheet of an .xlsx as text. */
function readSheet(buffer) {
  const files = {};
  for (let at = 0; buffer.readUInt32LE(at) === 0x04034b50;) {
    const size = buffer.readUInt32LE(at + 18);
    const nameLength = buffer.readUInt16LE(at + 26);
    const start = at + 30 + nameLength + buffer.readUInt16LE(at + 28);
    const data = buffer.subarray(start, start + size);
    const name = buffer.toString("utf8", at + 30, at + 30 + nameLength);
    files[name] = buffer.readUInt16LE(at + 8) === 8 ? inflateRawSync(data) : data;
    at = start + size;
  }
  const xml = String(files["xl/worksheets/sheet1.xml"]);
  return [...xml.matchAll(/<row[^>]*>(.*?)<\/row>/gs)].map((row) =>
    [...row[1].matchAll(/<c[^>]*>.*?<t[^>]*>(.*?)<\/t>.*?<\/c>/gs)].map((cell) => cell[1]),
  );
}

/** OpenAPI group `organization-admin` and the plan list. */
export function organizationRoutes(db) {
  const company = (id) => find(db.companies, id, "Company");
  const ofCompany = (rows, id) => rows.filter((row) => row.companyId === Number(id));

  /** Invitations not accepted yet, by token. */
  const invitations = new Map();
  const working = (id, employee) =>
    ofCompany(db.employees, id).find((item) => item.id === Number(employee) && item.status === "ACTIVE");
  const lockEmployee = (id, employee) =>
    working(id, employee) ?? fail(422, "Nhân viên không thuộc doanh nghiệp hoặc chưa hoạt động");

  function invite(companyId, body) {
    need(body, "code", "fullName", "phone", "role");
    oneOf(body.role, ["MANAGER", "OPERATOR", "GUIDE"], "role");
    const staff = ofCompany(db.employees, companyId);
    const known = staff.find((item) => item.phone === body.phone);
    if (staff.some((item) => item !== known && item.code === body.code)) conflict();
    // As the backend: the same phone again only for who left, or whose code has expired.
    const isOpen = [...invitations.values()].some(
      (item) => item.employeeId === known?.id && item.expiresAt > Date.now(),
    );
    if (known && known.status !== "LEFT" && (known.status !== "INVITED" || isOpen)) {
      fail(422, "Trùng số điện thoại hoặc phòng ban, chức danh không hợp lệ");
    }
    const id = known?.id ?? newId();
    const row = known ?? { id, companyId: Number(companyId) };
    if (!known) db.employees.push(row);
    Object.assign(row, { accessRole: body.role, status: "INVITED" });
    Object.assign(row, pick(body, "code", "fullName", "phone", "email", "departmentId", "positionId"));
    const token = randomUUID().replaceAll("-", "");
    invitations.set(token, { companyId: Number(companyId), employeeId: id, expiresAt: Date.now() + 7 * 86_400_000 });
    return { employeeId: id, token };
  }

  function review(id, body) {
    const row = company(id);
    if (row.verifyStatus !== "PENDING") fail(422, "Hồ sơ không chờ duyệt");
    if (!body.approved && !body.note) fail(422, "Cần nhập lý do từ chối");
    row.verifyStatus = body.approved ? "VERIFIED" : "REJECTED";
    row.verifyNote = body.note ?? null;
    for (const item of ofCompany(db.documents, id).filter((doc) => doc.status === "PENDING")) {
      Object.assign(item, { status: body.approved ? "APPROVED" : "REJECTED", reviewNote: body.note ?? null });
    }
    const action = body.approved ? "Duyệt tổ chức" : "Từ chối tổ chức";
    db.log(body.actorUserId, "ACCOUNT", action, [row.name, body.note].filter(Boolean).join(" · "));
    return { id: row.id };
  }

  function settled(id, request) {
    const key = request.headers["x-settlement-key"];
    if (!key) fail(400, "Required header 'X-Settlement-Key' is not present.");
    if (key !== "mock-settlement-key") fail(422, "Không xác thực được giao dịch");
    return Number(id);
  }

  /** Rows about the employees of one company. */
  const ofStaff = (rows, id) => {
    const ids = new Set(ofCompany(db.employees, id).map((item) => item.id));
    return rows.filter((item) => ids.has(item.employeeId));
  };

  /** What is left of the monthly quota plus the messages bought on top of it. */
  const smsBalanceOf = (id) => {
    const state = db.companyStates.get(Number(id));
    return state ? Math.max(0, state.smsQuota - state.smsUsed) + (state.smsBought ?? 0) : db.subscription.smsBalance;
  };

  return {
    "GET companies/plans": ({ query }) => paged(db.plans, query),
    "GET companies/pending": ({ query }) =>
      paged(
        db.companies.filter((item) => item.verifyStatus === "PENDING"),
        query,
      ),
    "GET companies/:company": (p) => company(p.company),
    "PUT companies/:company": ({ company: id, body }) => {
      need(body, "slug", "name", "hotline", "actorUserId");
      const fields = ["slug", "name", "taxCode", "hotline", "email", "address", "logoUrl", "description"];
      Object.assign(company(id), pick(body, ...fields));
      return { id: Number(id) };
    },
    "GET companies/:company/settings": ({ query }) => paged(db.settings, query),
    "PUT companies/:company/settings": ({ body }) => {
      need(body, "kind", "code", "name");
      oneOf(body.kind, ["DEPARTMENT", "POSITION", "EVENT_ROLE"], "setting kind");
      let row = db.settings.find((item) => item.kind === body.kind && item.code === body.code);
      if (!row) db.settings.push((row = { id: newId(), ...pick(body, "kind", "code") }));
      row.name = body.name;
      return { id: row.id };
    },
    "GET companies/:company/policy": () => db.policy,
    "PUT companies/:company/policy": ({ body }) => {
      need(body, "workStart", "workEnd", "breakMinutes", "lateGraceMinutes", "workdays", "tourDayUnits");
      Object.assign(db.policy, body);
      return { id: 1 };
    },
    "GET companies/:company/documents": ({ company: id, query }) => paged(ofCompany(db.documents, id), query),
    "POST companies/:company/documents": ({ company: id, body }) => {
      need(body, "kind", "fileUrl", "actorUserId");
      if (!/^https:\/\//.test(body.fileUrl)) fail(400, "Validation failure");
      const row = { id: newId(), companyId: Number(id), ...pick(body, "kind", "fileUrl", "expiryDate") };
      db.documents.push(Object.assign(row, { status: "PENDING", reviewNote: null }));
      const owner = company(id);
      if (owner.verifyStatus !== "VERIFIED") owner.verifyStatus = "PENDING";
      return { id: row.id };
    },
    /** For papers added by link. A round of the verification form is decided at `/review`. */
    "PATCH companies/:company/verification": ({ company: id, body }) => review(id, body),
    "PATCH companies/:company/verification/review": ({ company: id, body }) => {
      const round = db.verifications.find((item) => item.companyId === Number(id) && item.status === "SUBMITTED");
      if (!round) fail(422, "Hồ sơ không chờ duyệt.");
      review(id, body);
      round.status = body.approved ? "APPROVED" : "REJECTED";
      return roundOf(round);
    },

    "GET companies/:company/employees": ({ company: id, query }) => paged(ofCompany(db.employees, id), query),
    "POST companies/:company/employees": ({ company: id, body }) => invite(id, body),
    "POST companies/:company/employees/import": ({ company: id, file }) => {
      let rows;
      try {
        rows = readSheet(file);
      } catch {
        fail(422, "Không đọc được tệp XLSX");
      }
      const header = ["code", "fullName", "phone", "email", "role"];
      if (rows[0]?.join() !== header.join()) fail(422, `Cột bắt buộc theo thứ tự [${header.join(", ")}]`);
      if (rows.length < 2 || rows.length > 501) fail(422, "Cho phép từ 1 đến 500 dòng");
      return rows
        .slice(1)
        .map((cells) => invite(id, Object.fromEntries(header.map((name, index) => [name, cells[index]]))));
    },
    "GET companies/:company/employees/:employee": ({ employee }) =>
      db.employees.find((item) => item.id === Number(employee)) ?? fail(404, "Không tìm thấy nhân viên"),
    "PATCH companies/:company/employees/:employee": ({ employee, body }) => {
      need(body, "role", "status");
      oneOf(body.status, ["ACTIVE", "ON_LEAVE", "LOCKED", "LEFT"], "status");
      const row = find(db.employees, employee, "Employee");
      if (row.accessRole === "OWNER" || ["INVITED", "LEFT"].includes(row.status)) {
        fail(422, "Không thể thay đổi nhân viên này");
      }
      const role = { accessRole: body.role, status: body.status };
      Object.assign(row, role, pick(body, "departmentId", "positionId"));
      return { id: row.id };
    },
    "GET companies/:company/employees/:employee/tasks": ({ employee, query }) =>
      paged(
        db.tasks.filter((item) => item.assigneeId === Number(employee)),
        query,
      ),
    "PUT companies/:company/employees/:employee/attendance": ({ employee, body }) => {
      need(body, "workDate", "mark", "reason");
      oneOf(body.mark, ["X", "H", "M", "T", "P", "V"], "mark");
      const { id: employeeId, fullName } = find(db.employees, employee, "Employee");
      let row = db.sheets.find((item) => item.employeeId === employeeId && item.workDate === body.workDate);
      if (!row) {
        row = { employeeId, fullName, workDate: body.workDate, checkInAt: null, checkOutAt: null };
        db.sheets.push(row);
      }
      const units = { X: 1, H: 0.5, M: 1, T: db.policy.tourDayUnits, P: 0, V: 0 };
      Object.assign(row, { mark: body.mark, workUnits: units[body.mark], source: "MANUAL" });
      return { id: employeeId };
    },
    "POST companies/:company/employees/:employee/clock": ({ company: id, employee, body }) => {
      oneOf(body.action, ["IN", "OUT"], "action");
      const { id: employeeId, fullName } = lockEmployee(id, employee);
      const sheet = db.sheets.find((item) => item.employeeId === employeeId && item.workDate === db.today);
      if (body.action === "IN") {
        if (sheet) fail(422, "Đã có công trong ngày");
        const day = { employeeId, fullName, workDate: db.today, checkInAt: now(), checkOutAt: null };
        db.sheets.push({ ...day, mark: "V", workUnits: 0, source: "APP" });
      } else {
        if (!sheet?.checkInAt || sheet.checkOutAt) fail(422, "Chưa vào ca hoặc đã kết ca");
        Object.assign(sheet, { checkOutAt: now(), mark: "X", workUnits: 1 });
      }
      return { id: employeeId };
    },
    "POST companies/:company/employees/:employee/requests": ({ company: id, employee, body }) => {
      need(body, "kind", "fromAt", "toAt", "reason");
      oneOf(body.kind, ["LEAVE", "LATE", "EARLY", "OVERTIME", "REMOTE", "CORRECTION"], "kind");
      dateTimes(body, "fromAt", "toAt");
      if (Date.parse(body.toAt) <= Date.parse(body.fromAt)) fail(422, "Thời gian kết thúc phải sau thời gian bắt đầu");
      const row = { id: newId(), employeeId: lockEmployee(id, employee).id, status: "PENDING", approveNote: null };
      db.requests.push(Object.assign(row, pick(body, "kind", "fromAt", "toAt", "reason")));
      return { id: row.id };
    },
    "POST companies/:company/invitations/accept": ({ company: id, body }) => {
      need(body, "token", "actorUserId");
      const invitation = invitations.get(body.token);
      const row = db.employees.find((item) => item.id === invitation?.employeeId);
      const account = db.accounts.find((item) => item.id === Number(body.actorUserId));
      if (invitation?.companyId !== Number(id) || row?.status !== "INVITED" || account?.phone !== row.phone) {
        fail(422, "Lời mời không hợp lệ hoặc đã hết hạn");
      }
      row.status = "ACTIVE";
      invitations.delete(body.token);
      return { id: row.id };
    },
    "GET companies/:company/attendance/today": ({ company: id, query }) =>
      paged(
        ofStaff(db.sheets, id).filter((item) => item.workDate === db.today),
        query,
      ),
    "GET companies/:company/attendance": ({ company: id, query }) => {
      const [month, employee] = [query.get("month") ?? "", Number(query.get("employeeId"))];
      if (!/^\d{4}-\d{2}$/.test(month)) fail(400, "Failed to convert 'month'");
      const rows = ofStaff(db.sheets, id).filter((item) => item.workDate.startsWith(month));
      return paged(employee ? rows.filter((item) => item.employeeId === employee) : rows, query);
    },
    "GET companies/:company/requests": ({ company: id, query }) => paged(ofStaff(db.requests, id), query),
    "PATCH companies/:company/requests/:leave": ({ company: id, leave, body }) => {
      const row = db.requests.find((item) => item.id === Number(leave) && item.status === "PENDING");
      if (!row || !working(id, body.approverId)) fail(422, "Đơn hoặc người duyệt không hợp lệ");
      Object.assign(row, { status: body.approved ? "APPROVED" : "REJECTED", approveNote: body.note ?? null });
      return { id: row.id };
    },
    "GET companies/:company/schedules": ({ company: id, query }) => {
      const [month, employee] = [query.get("month") ?? "", Number(query.get("employeeId"))];
      const rows = ofStaff(db.schedules, id).filter(
        (item) => item.startAt.slice(0, 7) <= month && item.endAt.slice(0, 7) >= month,
      );
      return paged(employee ? rows.filter((item) => item.employeeId === employee) : rows, query);
    },
    "POST companies/:company/schedules": ({ body }) => {
      need(body, "employeeId", "kind", "title", "startAt", "endAt");
      dateTimes(body, "startAt", "endAt");
      oneOf(body.kind, ["EVENT", "SHIFT", "BUSY"], "kind");
      const [from, to] = [Date.parse(body.startAt), Date.parse(body.endAt)];
      if (to <= from) fail(422, "Thời gian kết thúc phải sau thời gian bắt đầu");
      const clash = (item) =>
        item.employeeId === body.employeeId && Date.parse(item.startAt) < to && Date.parse(item.endAt) > from;
      if (db.schedules.some(clash)) fail(422, "Nhân viên đã có lịch trùng thời gian này");
      const row = {
        ...{ id: newId(), fullName: find(db.employees, body.employeeId, "Employee").fullName },
        ...pick(body, "employeeId", "kind", "title", "startAt", "endAt", "eventId"),
        eventName: db.events.find((item) => item.id === body.eventId)?.name ?? null,
      };
      db.schedules.push(row);
      return { id: row.id };
    },
    "DELETE companies/:company/schedules/:schedule": ({ schedule }) => {
      const index = db.schedules.findIndex((item) => item.id === Number(schedule));
      if (index < 0) fail(404, "Không tìm thấy lịch có thể hủy");
      db.schedules.splice(index, 1);
      return { id: Number(schedule) };
    },

    "GET companies/:company/subscription": ({ company: id }) => ({
      ...db.subscription,
      smsBalance: smsBalanceOf(id),
      employees: ofCompany(db.employees, id).length,
      activeEvents: ofCompany([...db.events, ...db.otherEvents], id).filter(
        (item) => Date.parse(item.endAt) > Date.now(),
      ).length,
    }),
    "POST companies/:company/orders": ({ company: id, body }) => {
      need(body, "method");
      oneOf(body.method, ["VIETQR", "CARD"], "method");
      if (!(body.planId && body.cycle) && !body.smsQty) fail(422, "Chọn gói kèm chu kỳ hoặc số SMS");
      const plan = db.plans.find((item) => item.id === body.planId);
      const planPrice = plan ? (body.cycle === "YEAR" ? plan.priceYear : plan.priceMonth) : 0;
      const amount = planPrice + Number(body.smsQty ?? 0) * 350;
      const orderId = newId();
      const code = `DH${orderId}`;
      db.payments.unshift({
        ...{
          id: newId(),
          companyId: Number(id),
          orderId,
          code,
          kind: plan ? "PLAN" : "SMS",
          method: body.method,
          amount,
        },
        ...{ status: "PENDING", paidAt: null, expiresAt: new Date(Date.now() + 86_400_000).toISOString() },
        order: { planId: plan?.id, smsQty: Number(body.smsQty ?? 0) },
      });
      const checkoutUrl = `https://pay.example.com/${code}`;
      return { id: orderId, code, totalAmount: amount, method: body.method, checkoutUrl };
    },
    "POST companies/:company/orders/:order/settlement": ({ company: id, order, body, request }) => {
      const orderId = settled(order, request);
      need(body, "transactionId", "amount");
      const payment = db.payments.find((item) => item.orderId === orderId) ?? fail(404, "Không tìm thấy đơn hàng");
      if (payment.amount !== body.amount) fail(422, "Số tiền không khớp đơn hàng");
      if (payment.status === "SUCCESS") fail(422, "Đơn hàng đã thanh toán");
      Object.assign(payment, { status: "SUCCESS", paidAt: now() });
      const plan = db.plans.find((item) => item.id === payment.order?.planId);
      if (plan) {
        const limits = pick(plan, "maxEmployees", "maxActiveEvents", "maxParticipantsPerEvent");
        Object.assign(db.subscription, { planId: plan.id, ...limits });
      }
      const state = db.companyStates.get(Number(id));
      if (state) state.smsBought = (state.smsBought ?? 0) + (payment.order?.smsQty ?? 0);
      const net = Math.round(payment.amount / 1.1);
      const { name: buyerName, taxCode: buyerTaxCode } = company(id);
      db.invoices.unshift({
        ...{
          id: newId(),
          companyId: Number(id),
          orderId,
          invoiceSeries: null,
          invoiceNo: null,
          buyerName,
          buyerTaxCode,
          amount: net,
        },
        ...{ vatAmount: payment.amount - net, totalAmount: payment.amount, status: "DRAFT", fileUrl: null },
      });
      return { id: orderId };
    },
    "GET companies/:company/payments": ({ company: id, query }) =>
      paged(ofCompany(db.payments, id), query).map((item) => ({ ...item, order: undefined })),
    "GET companies/:company/invoices": ({ company: id, query }) => paged(ofCompany(db.invoices, id), query),
    "PATCH companies/:company/invoices/:invoice": ({ invoice, body, request }) => {
      settled(invoice, request);
      need(body, "series", "number", "fileUrl");
      const issued = { invoiceSeries: body.series, invoiceNo: body.number, fileUrl: body.fileUrl, status: "ISSUED" };
      Object.assign(find(db.invoices, invoice, "Invoice"), issued);
      return { id: Number(invoice) };
    },
  };
}
