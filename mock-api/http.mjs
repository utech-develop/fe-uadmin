/** Checks shared by the route files. */
export class Problem extends Error {
  constructor(status, detail, errors) {
    super(detail);
    Object.assign(this, { status, detail, errors });
  }
}

export const fail = (status, detail, errors) => {
  throw new Problem(status, detail, errors);
};
export const conflict = () => fail(409, "Dữ liệu trùng hoặc tham chiếu không hợp lệ");

let lastId = 1000;
export const newId = () => ++lastId;
export const now = () => new Date().toISOString();

export const find = (rows, id, what) =>
  rows.find((row) => String(row.id) === String(id)) ?? fail(404, `${what} not found`);

/** Spring answers 400 with one entry per missing field. */
export function need(body, ...fields) {
  const missing = fields.filter((field) => body[field] === undefined || body[field] === null || body[field] === "");
  const errors = missing.map((field) => ({ field, message: "không được để trống" }));
  if (missing.length) fail(400, "Validation failure", errors);
}

export const oneOf = (value, values, what) => values.includes(value) || fail(422, `Invalid ${what}`);

export const pick = (body, ...fields) => Object.fromEntries(fields.map((field) => [field, body[field] ?? null]));

/** Timestamps without an offset are rejected, as by the real service. */
export function dateTimes(body, ...fields) {
  for (const field of fields) {
    if (body[field] && !/T.*(Z|[+-]\d\d:\d\d)$/.test(body[field])) fail(400, "Failed to read request");
  }
}

export function paged(rows, query) {
  const size = Math.min(Number(query.get("size") ?? 20), 100);
  const page = Number(query.get("page") ?? 0);
  return rows.slice(page * size, page * size + size);
}
