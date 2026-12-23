/**
 * Proposed endpoints for signing a company up and verifying it, as the
 * prototype draws them. The real backend has none of them yet
 * (`docs/api/backend-contract.md`, "API đề xuất").
 */
import { conflict, fail, find, need, newId, now, pick } from "./http.mjs";

const STEPS = ["legal", "contact", "about", "documents"];
const TRAVEL = ["DOMESTIC", "INTERNATIONAL"];
const MAX_FILE = 10 * 1024 * 1024;

const slugOf = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function blankDraft(company) {
  return { companyId: company.id, values: {}, done: [], files: {}, skipped: false, savedAt: null, submittedAt: null };
}

/** A company that signed up a day ago and has not started verification, for the sample account. */
export function seedVerification(db) {
  const company = {
    ...{ id: 3, slug: "sen-vang-travel", name: "Sen Vàng Travel", taxCode: null, hotline: null, email: null },
    ...{ address: null, logoUrl: null, description: null, verifyStatus: "UNVERIFIED", verifyNote: null },
    types: ["DOMESTIC", "EVENT"],
  };
  db.companies.push(company);
  db.verifications = [blankDraft(company)];
  db.signups = [];
}

export function verificationRoutes(db) {
  const company = (id) => find(db.companies, id, "company");
  const seller = (id) => {
    const row = db.signups.find((s) => s.kind === "sale" && s.userId === Number(id));
    if (!row) fail(403, "Sales account required");
    return row;
  };
  const draftOf = (id) => {
    const owner = company(id);
    let row = db.verifications.find((item) => item.companyId === owner.id);
    if (!row) db.verifications.push((row = blankDraft(owner)));
    return row;
  };
  const view = (id) => {
    const owner = company(id);
    return { ...draftOf(id), types: owner.types ?? [], verifyStatus: owner.verifyStatus, verifyNote: owner.verifyNote };
  };
  const editable = (id) => {
    if (company(id).verifyStatus === "PENDING") fail(422, "Hồ sơ đang chờ duyệt, không sửa được");
    if (company(id).verifyStatus === "VERIFIED") fail(422, "Doanh nghiệp đã được xác minh");
  };

  return {
    "GET sales/me": ({ query }) => {
      const row = seller(query.get("actorUserId"));
      const tours =
        row.status === "active"
          ? db.tours
              .filter((t) => t.companyId === 1 && t.status === "PUBLISHED" && t.saleMode !== "PRIVATE")
              .flatMap((t) => {
                const next = db.departures
                  .filter(
                    (d) =>
                      d.tourId === t.id &&
                      d.status === "OPEN" &&
                      d.departDate >= now().slice(0, 10) &&
                      d.capacity > d.seatsHeld,
                  )
                  .sort((a, b) => a.departDate.localeCompare(b.departDate))[0];
                return next
                  ? [
                      {
                        title: t.title,
                        slug: t.slug,
                        date: next.departDate,
                        available: next.capacity - (next.seatsHeld ?? 0),
                      },
                    ]
                  : [];
              })
              .sort((a, b) => a.date.localeCompare(b.date))
          : [];
      return { status: row.status, company: row.status ? company(1).name : null, referral: "S" + row.userId, tours };
    },
    "POST sales/me/join": ({ body }) => {
      const row = seller(body.actorUserId);
      if (row.status) conflict();
      if (body.invite !== "XANH24") fail(422, "Invalid invite");
      row.status = "pending";
      return { status: row.status };
    },
    "POST sales/me/demo-approval": ({ body }) => {
      const row = seller(body.actorUserId);
      if (row.status !== "pending") conflict();
      row.status = "active";
      return { status: row.status };
    },
    /** Server only: creates the company and its owner after the phone is confirmed. */
    "POST auth/register": ({ body }) => {
      need(body, "fullName", "phone", "email");
      if (db.signups.some((item) => item.phone === body.phone)) conflict();
      if (body.kind === "sale") {
        if (body.invite && body.invite !== "XANH24") fail(422, "Invalid invite");
        const userId = newId();
        db.signups.push({ userId, kind: "sale", phone: body.phone, status: body.invite ? "pending" : null });
        return { userId, companyId: null };
      }
      need(body, "companyName", "companyTypes");
      const owner = {
        ...{ id: newId(), slug: `${slugOf(body.companyName)}-${Date.now() % 10000}`, name: body.companyName },
        ...{ taxCode: null, hotline: null, email: body.email, address: null, logoUrl: null, description: null },
        ...{ verifyStatus: "UNVERIFIED", verifyNote: null, types: body.companyTypes },
      };
      db.companies.push(owner);
      db.verifications.push(blankDraft(owner));
      const userId = newId();
      db.signups.push({ userId, companyId: owner.id, ...pick(body, "fullName", "phone", "email"), createdAt: now() });
      return { userId, companyId: owner.id };
    },

    "GET companies/:company/verification": ({ company: id }) => view(id),
    /** Saves the draft; `step` marks that part as done, `skipped` starts the trial. */
    "PUT companies/:company/verification": ({ company: id, body }) => {
      const row = draftOf(id);
      if (body.skipped !== undefined) row.skipped = Boolean(body.skipped);
      if (body.values) {
        editable(id);
        row.values = { ...row.values, ...body.values };
      }
      if (STEPS.includes(body.step) && !row.done.includes(body.step)) row.done.push(body.step);
      row.savedAt = now();
      return view(id);
    },
    "POST companies/:company/verification/files/:kind": ({ company: id, kind, file }) => {
      editable(id);
      if (!["BUSINESS_REG", "TRAVEL_LICENSE", "OWNER_ID", "LOGO"].includes(kind))
        fail(400, "Loại giấy tờ không hợp lệ");
      if (!file) fail(400, "Thiếu file");
      if (
        kind === "LOGO" &&
        !file.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) &&
        !file.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))
      )
        fail(422, "Logo phải là ảnh PNG hoặc JPG");
      if (file.length > MAX_FILE) fail(422, "File lớn hơn 10 MB");
      const row = draftOf(id);
      row.files[kind] = {
        fileName: file.filename,
        size: file.length,
        fileUrl: `https://files.example.com/verification/${id}/${encodeURIComponent(file.filename)}`,
        uploadedAt: now(),
      };
      return view(id);
    },
    "DELETE companies/:company/verification/files/:kind": ({ company: id, kind }) => {
      editable(id);
      const row = draftOf(id);
      delete row.files[kind];
      row.done = row.done.filter((step) => step !== "documents");
      return view(id);
    },
    /** Sends the draft for review: copies it onto the company and files the papers. */
    "POST companies/:company/verification": ({ company: id, body }) => {
      editable(id);
      if (!body.confirmed) fail(422, "Cần xác nhận thông tin là đúng");
      const owner = company(id);
      const row = draftOf(id);
      const values = row.values;
      const missing = STEPS.find((step) => !row.done.includes(step));
      if (missing) fail(422, `Phần ${missing} chưa xong`);
      if (!row.files.BUSINESS_REG) fail(422, "Thiếu giấy chứng nhận đăng ký doanh nghiệp");
      if ((owner.types ?? []).some((type) => TRAVEL.includes(type)) && !row.files.TRAVEL_LICENSE)
        fail(422, "Thiếu giấy phép kinh doanh dịch vụ lữ hành");
      if (db.companies.some((item) => item.id !== owner.id && item.taxCode && item.taxCode === values.taxCode))
        fail(409, "Mã số thuế này đã được doanh nghiệp khác đăng ký");
      Object.assign(owner, {
        taxCode: values.taxCode,
        email: values.email ?? owner.email,
        hotline: values.hotline || values.phone || owner.hotline,
        address: [values.street, values.ward, values.province].filter(Boolean).join(", "),
        logoUrl: row.files.LOGO?.fileUrl ?? owner.logoUrl,
        description: values.intro || owner.description,
        verifyStatus: "PENDING",
        verifyNote: null,
      });
      for (const [kind, file] of Object.entries(row.files)) {
        if (kind === "LOGO") continue;
        db.documents.push({
          ...{ id: newId(), companyId: owner.id, kind, fileUrl: file.fileUrl, expiryDate: null },
          ...{ status: "PENDING", reviewNote: null },
        });
      }
      row.submittedAt = now();
      return view(id);
    },
  };
}
