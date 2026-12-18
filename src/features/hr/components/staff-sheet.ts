import type { EmployeeRole } from "@/shared/api/enums";
import { slugify } from "@/shared/utils/format";

import { INVITE_DEFAULTS, type InviteInput } from "../types/hr";

/** Columns the backend reads, in the order it requires. */
const BACKEND_HEADER = ["code", "fullName", "phone", "email", "role"] as const;
type Column = (typeof BACKEND_HEADER)[number];

export const STAFF_TEMPLATE = [
  ["Mã nhân viên", "Họ tên", "Số điện thoại", "Email", "Quyền"],
  ["NV101", "Nguyễn Văn An", "0900000001", "an@example.com", "Hướng dẫn viên"],
] as const;

const HEADINGS: Record<string, Column> = {
  ...{ "ma-nhan-vien": "code", "ma-nv": "code", ma: "code", code: "code" },
  ...{ "ho-ten": "fullName", "ho-va-ten": "fullName", fullname: "fullName", name: "fullName" },
  ...{ "so-dien-thoai": "phone", "dien-thoai": "phone", sdt: "phone", phone: "phone" },
  email: "email",
  ...{ quyen: "role", "vai-tro": "role", role: "role" },
};
const ROLES: Record<string, EmployeeRole> = {
  ...{ manager: "MANAGER", "quan-ly": "MANAGER", operator: "OPERATOR", "dieu-hanh": "OPERATOR" },
  ...{ guide: "GUIDE", "huong-dan-vien": "GUIDE", hdv: "GUIDE" },
};

/** Excel drops the leading zero of a phone number stored as a number. */
const fixPhone = (value: string) => {
  const digits = value.replace(/[\s.]/g, "");
  return /^[35789]\d{8}$/.test(digits) ? `0${digits}` : digits;
};

/** Sheet rows → invitations, or null when a required column is missing. An unknown role stays invalid on purpose. */
export function toInvites(rows: string[][]): { row: number; input: InviteInput }[] | null {
  const columns = (rows[0] ?? []).map((heading) => HEADINGS[slugify(heading)]);
  if (!["code", "fullName", "phone", "role"].every((column) => columns.includes(column as Column))) return null;
  return rows.slice(1).map((cells, index) => {
    const input: InviteInput = { ...INVITE_DEFAULTS };
    columns.forEach((column, position) => {
      const value = cells[position] ?? "";
      if (column === "phone") input.phone = fixPhone(value);
      else if (column === "role") input.role = ROLES[slugify(value)] ?? (value as EmployeeRole);
      else if (column) input[column] = value;
    });
    return { row: index + 2, input };
  });
}

/** The same people in the exact layout the backend reads. */
export function toBackendSheet(people: readonly InviteInput[]): string[][] {
  return [[...BACKEND_HEADER], ...people.map((person) => BACKEND_HEADER.map((column) => person[column]))];
}
