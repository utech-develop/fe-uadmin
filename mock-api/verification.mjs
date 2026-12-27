/**
 * Verification of a company, as the real backend does it: the answers are kept
 * unread as one JSON text per round, files are uploaded on their own and named
 * when the round is sent. The routes of sales partners are proposals.
 */
import { conflict, fail, find, newId, now } from "./http.mjs";

const MAX_FILE = 15 * 1024 * 1024;
const KINDS = ["BUSINESS_REG", "TRAVEL_LICENSE", "REP_ID", "OTHER"];
/** By the first bytes: what the sample files and an upload can be. */
const fileType = (file) =>
  file?.subarray(0, 4).toString("latin1") === "%PDF"
    ? "application/pdf"
    : file?.[0] === 0xff && file[1] === 0xd8
      ? "image/jpeg"
      : file?.subarray(1, 4).toString("latin1") === "PNG"
        ? "image/png"
        : null;

export const slugOf = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The fields the real backend has for a round. */
export const roundOf = ({ id, companyId, roundNo, status, currentStep, snapshot }) => ({
  ...{ id, companyId, roundNo, status, currentStep },
  snapshotJson: JSON.stringify(snapshot),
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
function seedSentRound(db, company) {
  const documents = [
    ["BUSINESS_REG", "dang-ky-kinh-doanh.pdf"],
    ["TRAVEL_LICENSE", "giay-phep-lu-hanh.pdf"],
  ].map(([kind, fileName]) => {
    const file = { id: newId(), companyId: company.id, fileName, mimeType: "application/pdf" };
    db.verificationFiles.push({ ...file, content: samplePdf(fileName) });
    return { kind, fileId: file.id, docNo: null };
  });
  const files = documents.map(({ kind, fileId }, index) => [
    kind,
    { fileId, fileName: db.verificationFiles[index].fileName, size: 180_000 },
  ]);
  db.verifications.push({
    ...{ id: newId(), companyId: company.id, roundNo: 1, status: "SUBMITTED", currentStep: 5, documents },
    snapshot: {
      ...{ taxCode: company.taxCode, legalName: "Công ty TNHH Biển Đông Tour", shortName: "Biển Đông" },
      ...{ foundedYear: "2019", size: "M", street: "25 Bạch Đằng", ward: "Phường Hải Châu", province: "Đà Nẵng" },
      ...{ repName: "Hoàng Hải Yến", repTitle: "Giám đốc", repPhone: "0900000201", phone: "0900000200" },
      ...{ email: company.email, hours: "8:00–17:30, thứ Hai đến thứ Bảy", intro: company.description },
      ...{ strengths: "Cù Lao Chàm, Lý Sơn", invoiceSame: true, invoiceEmail: company.email },
      form: {
        ...{ done: ["legal", "contact", "about", "documents"], files: Object.fromEntries(files) },
        ...{ skipped: false, savedAt: now(), submittedAt: now() },
      },
    },
  });
}

/** A company that signed up a day ago and has not started verification, for the sample account. */
export function seedVerification(db) {
  const company = {
    ...{ id: 3, slug: "sen-vang-travel", name: "Sen Vàng Travel", taxCode: null, hotline: null, email: null },
    ...{ address: null, logoUrl: null, description: null, verifyStatus: "UNVERIFIED", verifyNote: null },
    companyType: "TRAVEL_DOMESTIC",
  };
  db.companies.push(company);
  db.verifications = [];
  db.verificationFiles = [];
  seedSentRound(
    db,
    db.companies.find((item) => item.id === 2),
  );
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
  const roundsOf = (id) =>
    db.verifications.filter((item) => item.companyId === Number(id)).sort((a, b) => b.roundNo - a.roundNo);
  const latest = (id) => roundsOf(id)[0] ?? fail(422, "Chưa có hồ sơ xác minh doanh nghiệp.");
  const fileOf = (id, fileId) =>
    db.verificationFiles.find((item) => item.id === Number(fileId) && item.companyId === Number(id));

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
    "GET companies/:company/verification": ({ company: id }) => roundOf(latest(id)),
    /** Replaces the draft, or starts the next round when the last one was decided. */
    "PUT companies/:company/verification/draft": ({ company: id, body }) => {
      const owner = company(id);
      if (!body.snapshot || !(body.currentStep >= 1 && body.currentStep <= 5)) fail(400, "Validation failure");
      const [last] = roundsOf(id);
      if (last?.status === "SUBMITTED") fail(422, "Hồ sơ đang chờ duyệt, chưa thể chỉnh sửa.");
      let row = last?.status === "DRAFT" ? last : null;
      if (!row) {
        row = { id: newId(), companyId: owner.id, roundNo: (last?.roundNo ?? 0) + 1, status: "DRAFT", documents: [] };
        db.verifications.push(row);
      }
      Object.assign(row, { currentStep: body.currentStep, snapshot: body.snapshot });
      return roundOf(row);
    },
    "POST companies/:company/verification/documents": ({ company: id, file }) => {
      const mimeType = fileType(file);
      if (!mimeType || file.length > MAX_FILE) fail(422, "Tệp không hợp lệ. Chỉ nhận PDF, JPG, PNG tối đa 15 MB.");
      const row = { id: newId(), companyId: company(id).id, fileName: file.filename, mimeType };
      db.verificationFiles.push({ ...row, content: file });
      return { ...row, sizeBytes: file.length, purpose: "DOCUMENT" };
    },
    /** Like the real one, leaves the answers in the round: nothing is copied onto the company. */
    "POST companies/:company/verification/submit": ({ company: id, body }) => {
      const owner = company(id);
      const documents = body.documents ?? [];
      const has = (kind) => documents.some((item) => item.kind === kind);
      if (!body.snapshot || !documents.length || documents.some((item) => !KINDS.includes(item.kind))) {
        fail(400, "Validation failure");
      }
      if (!body.confirmed) fail(422, "Cần xác nhận thông tin là đúng.");
      if (!has("BUSINESS_REG")) fail(422, "Tải giấy chứng nhận đăng ký doanh nghiệp.");
      const row = roundsOf(id)[0];
      if (row?.status !== "DRAFT") fail(422, "Không có hồ sơ nháp để gửi xác minh.");
      if (owner.companyType?.startsWith("TRAVEL_") && !has("TRAVEL_LICENSE")) {
        fail(422, "Doanh nghiệp lữ hành cần giấy phép kinh doanh dịch vụ lữ hành.");
      }
      if (documents.some((item) => !fileOf(id, item.fileId))) fail(422, "Tệp giấy tờ không tồn tại.");
      for (const { kind } of documents) {
        db.documents.push({
          ...{ id: newId(), companyId: owner.id, kind, fileUrl: null, expiryDate: null },
          ...{ status: "PENDING", reviewNote: null },
        });
      }
      Object.assign(row, { status: "SUBMITTED", currentStep: 5, snapshot: body.snapshot, documents });
      Object.assign(owner, { verifyStatus: "PENDING", verifyNote: null });
      return roundOf(row);
    },
    "GET companies/:company/verification/documents": ({ company: id }) => {
      const [row] = roundsOf(id);
      return (row?.documents ?? []).map(({ kind, fileId, docNo }) => ({
        ...{ fileId, fileName: fileOf(id, fileId).fileName, kind, docNo },
        status: row.status === "SUBMITTED" ? "PENDING" : row.status,
        downloadUrl: `/api/v1/companies/${row.companyId}/verification/documents/${fileId}`,
      }));
    },
    "GET companies/:company/verification/documents/:document": ({ company: id, document }) => {
      const item = fileOf(id, document) ?? fail(404, "Không tìm thấy tệp.");
      const name = encodeURIComponent(item.fileName);
      return { file: item.content, type: item.mimeType, disposition: `attachment; filename*=UTF-8''${name}` };
    },
  };
}
