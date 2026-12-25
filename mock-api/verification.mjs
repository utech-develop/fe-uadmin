/**
 * Proposed endpoints for verifying a company and for sales partners, as the
 * prototype draws them. The real backend answers other paths or none
 * (`docs/api/backend-contract.md`, "API đề xuất"). What an administrator
 * reads about a round (`roundOf`, `verification/documents`) is as in the real one.
 */
import { conflict, fail, find, newId, now } from "./http.mjs";

const STEPS = ["legal", "contact", "about", "documents"];
const TRAVEL = ["TRAVEL_DOMESTIC", "TRAVEL_INTL"];
const MAX_FILE = 10 * 1024 * 1024;

export const slugOf = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function blankDraft(company) {
  return {
    ...{ id: newId(), companyId: company.id, roundNo: 1, status: "DRAFT" },
    ...{ values: {}, done: [], files: {}, skipped: false, savedAt: null, submittedAt: null },
  };
}

/** The fields the real backend has for a round. */
export const roundOf = ({ id, companyId, roundNo, status, done, values }) => ({
  ...{ id, companyId, roundNo, status, currentStep: Math.min(done.length + 1, 5) },
  snapshotJson: JSON.stringify(values),
});

/** One page that only shows its title. */
function samplePdf(title) {
  const text = `BT /F1 24 Tf 72 720 Td (${title.replace(/[^\w .-]/g, "")}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  const start = pdf.length;
  pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}

/** The round of the sample company that waits for an administrator. */
function sentRound(company) {
  const file = (fileName) => ({ fileId: newId(), fileName, size: 180_000, fileUrl: "", uploadedAt: now() });
  return {
    ...blankDraft(company),
    ...{ status: "SUBMITTED", done: [...STEPS], savedAt: now(), submittedAt: now() },
    files: { BUSINESS_REG: file("dang-ky-kinh-doanh.pdf"), TRAVEL_LICENSE: file("giay-phep-lu-hanh.pdf") },
    values: {
      ...{ taxCode: company.taxCode, legalName: "Công ty TNHH Biển Đông Tour", shortName: "Biển Đông" },
      ...{ foundedYear: "2019", size: "M", street: "25 Bạch Đằng", ward: "Phường Hải Châu", province: "Đà Nẵng" },
      ...{ repName: "Hoàng Hải Yến", repTitle: "Giám đốc", repPhone: "0900000201", phone: "0900000200" },
      ...{ email: company.email, hours: "8:00–17:30, thứ Hai đến thứ Bảy", intro: company.description },
      ...{ strengths: "Cù Lao Chàm, Lý Sơn", invoiceSame: true, invoiceEmail: company.email },
    },
  };
}

/** A company that signed up a day ago and has not started verification, for the sample account. */
export function seedVerification(db) {
  const company = {
    ...{ id: 3, slug: "sen-vang-travel", name: "Sen Vàng Travel", taxCode: null, hotline: null, email: null },
    ...{ address: null, logoUrl: null, description: null, verifyStatus: "UNVERIFIED", verifyNote: null },
    types: ["TRAVEL_DOMESTIC"],
  };
  db.companies.push(company);
  db.verifications = [blankDraft(company), sentRound(db.companies.find((item) => item.id === 2))];
  db.signups = [];
  // Files of a round have no link of their own.
  for (const item of db.documents) if (item.companyId === 2) item.fileUrl = null;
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
    const row = draftOf(id);
    // The draft for its company, the round for administrators: the paths are the same.
    return {
      ...row,
      ...roundOf(row),
      types: owner.types ?? [],
      verifyStatus: owner.verifyStatus,
      verifyNote: owner.verifyNote,
    };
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
    "GET companies/:company/verification": ({ company: id }) => view(id),
    /** Saves the draft; `step` marks that part as done, `skipped` starts the trial. */
    "PUT companies/:company/verification": ({ company: id, body }) => {
      const row = draftOf(id);
      if (body.skipped !== undefined) row.skipped = Boolean(body.skipped);
      if (body.values) {
        editable(id);
        if (row.status !== "DRAFT") Object.assign(row, { status: "DRAFT", roundNo: row.roundNo + 1 });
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
        fileId: newId(),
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
      Object.assign(row, { submittedAt: now(), status: "SUBMITTED" });
      return view(id);
    },
    "GET companies/:company/verification/documents": ({ company: id }) => {
      const row = draftOf(id);
      if (row.status === "DRAFT") return [];
      return Object.entries(row.files)
        .filter(([kind]) => kind !== "LOGO")
        .map(([kind, { fileId, fileName }]) => ({
          ...{ fileId, fileName, kind: kind === "OWNER_ID" ? "REP_ID" : kind, docNo: null },
          status: row.status === "SUBMITTED" ? "PENDING" : row.status,
          downloadUrl: `/api/v1/companies/${row.companyId}/verification/documents/${fileId}`,
        }));
    },
    "GET companies/:company/verification/documents/:document": ({ company: id, document }) => {
      const item = Object.values(draftOf(id).files).find(({ fileId }) => String(fileId) === document);
      if (!item) fail(404, "Không tìm thấy tệp.");
      const name = encodeURIComponent(item.fileName);
      return {
        file: samplePdf(item.fileName),
        type: "application/pdf",
        disposition: `attachment; filename*=UTF-8''${name}`,
      };
    },
  };
}
