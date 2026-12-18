import { excelDate } from "@/shared/utils/xlsx";
import { slugify } from "@/shared/utils/format";

import { PARTICIPANT_DEFAULTS, type ParticipantInput } from "../types/events";

type Column = keyof ParticipantInput;

/** Header row of the template, in the order people fill it in. */
export const PARTICIPANT_TEMPLATE = [
  ["Họ tên", "Số điện thoại", "Email", "Số CCCD", "Ngày sinh", "Giới tính"],
  ["Nguyễn Văn An", "0900000001", "", "", "15/08/1990", "Nam"],
] as const;

/** Accepted headings without accents, so "Ho ten" and "Họ và tên" both work. */
const HEADINGS: Record<string, Column> = {
  "ho-ten": "fullName",
  "ho-va-ten": "fullName",
  "full-name": "fullName",
  fullname: "fullName",
  name: "fullName",
  "so-dien-thoai": "phone",
  "dien-thoai": "phone",
  sdt: "phone",
  phone: "phone",
  email: "email",
  "so-cccd": "idNumber",
  cccd: "idNumber",
  "cccd-ho-chieu": "idNumber",
  "ho-chieu": "idNumber",
  "id-number": "idNumber",
  "ngay-sinh": "birthDate",
  "birth-date": "birthDate",
  "gioi-tinh": "gender",
  gender: "gender",
};
const GENDERS: Record<string, ParticipantInput["gender"]> = {
  nam: "MALE",
  male: "MALE",
  nu: "FEMALE",
  female: "FEMALE",
  khac: "OTHER",
  other: "OTHER",
};

/** Excel drops the leading zero of a phone number stored as a number. */
const fixPhone = (value: string) => {
  const digits = value.replace(/[\s.]/g, "");
  return /^[35789]\d{8}$/.test(digits) ? `0${digits}` : digits;
};

/** Sheet rows → people, or null when there is no name column. `row` is the number shown in Excel. */
export function toParticipants(rows: string[][]): { row: number; input: ParticipantInput }[] | null {
  const columns = (rows[0] ?? []).map((heading) => HEADINGS[slugify(heading)]);
  if (!columns.includes("fullName")) return null;
  return rows.slice(1).map((cells, index) => {
    const input = { ...PARTICIPANT_DEFAULTS };
    columns.forEach((column, position) => {
      const value = cells[position] ?? "";
      if (!column || !value) return;
      if (column === "phone") input.phone = fixPhone(value);
      else if (column === "birthDate") input.birthDate = excelDate(value) ?? "";
      else if (column === "gender") input.gender = GENDERS[slugify(value)] ?? "";
      else input[column] = value;
    });
    return { row: index + 2, input };
  });
}
