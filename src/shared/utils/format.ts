import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

import { siteConfig } from "@/shared/config/site";

dayjs.extend(utc);
dayjs.extend(timezone);

export const DATE_FORMAT = "DD/MM/YYYY";
export const DATE_TIME_FORMAT = "DD/MM/YYYY HH:mm";

/** `2026-12-13` or an ISO timestamp → `13/12/2026`. Date-only values are not shifted by time zone. */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return dayjs(value).format(DATE_FORMAT);
  return dayjs(value).tz(siteConfig.defaultTimeZone).format(DATE_FORMAT);
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "";
  return dayjs(value).tz(siteConfig.defaultTimeZone).format(DATE_TIME_FORMAT);
}

/** Today in Vietnam time as `YYYY-MM-DD`, for `<input type="date">` bounds. */
export function todayIso(offsetDays = 0): string {
  return dayjs().tz(siteConfig.defaultTimeZone).add(offsetDays, "day").format("YYYY-MM-DD");
}

const currencyFormatters = new Map<string, Intl.NumberFormat>();

/** 3890000 → `3.890.000 ₫` (vi) or `₫3,890,000` (en). */
export function formatCurrency(amount: number, locale = "vi"): string {
  let formatter = currencyFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", {
      style: "currency",
      currency: siteConfig.currency,
      maximumFractionDigits: 0,
    });
    currencyFormatters.set(locale, formatter);
  }
  return formatter.format(amount);
}

/** `Nguyễn Gia Huy` → `NH`: first and last word, as in the prototype. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";
  const last = words.length > 1 ? words[words.length - 1] : "";
  return `${words[0].charAt(0)}${last.charAt(0)}`.toLocaleUpperCase("vi");
}

/** Personal data shown in lists is masked: `0912345678` → `091****678`. */
export function maskPhone(phone: string | null | undefined): string {
  if (!phone) return "";
  const digits = phone.replace(/\s+/g, "");
  if (digits.length < 7) return "*".repeat(digits.length);
  return `${digits.slice(0, 3)}${"*".repeat(digits.length - 6)}${digits.slice(-3)}`;
}

/** `an.nguyen@example.com` → `a*******@example.com`. */
export function maskEmail(email: string | null | undefined): string {
  if (!email) return "";
  const [name, domain] = email.split("@");
  if (!domain) return "*".repeat(email.length);
  return `${name.slice(0, 1)}${"*".repeat(Math.max(name.length - 1, 1))}@${domain}`;
}

/** `2026-12-20T07:00` from `<input type="datetime-local">` → `2026-12-20T07:00:00+07:00`, which the backend requires. */
export function toOffsetDateTime(value: string | null | undefined): string | null {
  if (!value) return null;
  return dayjs.tz(value, siteConfig.defaultTimeZone).format("YYYY-MM-DDTHH:mm:ssZ");
}

/** ISO timestamp → value of `<input type="datetime-local">` in Vietnam time. */
export function toDateTimeInput(value: string | null | undefined): string {
  return value ? dayjs(value).tz(siteConfig.defaultTimeZone).format("YYYY-MM-DDTHH:mm") : "";
}

/** ISO timestamp → `2026-12-20` in Vietnam time, for grouping by day. */
export function dayKey(value: string | Date): string {
  return dayjs(value).tz(siteConfig.defaultTimeZone).format("YYYY-MM-DD");
}

/** ISO timestamp or `HH:mm:ss` → `07:30`. */
export function formatTime(value: string | null | undefined): string {
  if (!value) return "";
  if (/^\d{2}:\d{2}/.test(value)) return value.slice(0, 5);
  return dayjs(value).tz(siteConfig.defaultTimeZone).format("HH:mm");
}

/** Adds days to a `YYYY-MM-DD` date. */
export function addDays(date: string, days: number): string {
  return dayjs(date).add(days, "day").format("YYYY-MM-DD");
}

/** Whole days from today to a `YYYY-MM-DD` date or timestamp; negative in the past. */
export function daysFromToday(value: string): number {
  return dayjs(dayKey(value)).diff(dayjs(todayIso()), "day");
}

/** Days of a `YYYY-MM` month as `YYYY-MM-DD`. */
export function daysOfMonth(month: string): string[] {
  const first = dayjs(`${month}-01`);
  return Array.from({ length: first.daysInMonth() }, (_, index) => first.add(index, "day").format("YYYY-MM-DD"));
}

/** 0 = Sunday, as in `Date#getDay`. */
export function weekdayOf(date: string): number {
  return dayjs(date).day();
}

/** `Hà Nội – Sa Pa 3N2Đ` → `ha-noi-sa-pa-3n2d`. */
export function slugify(text: string, max = 160): string {
  return text
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/, "");
}

/** Case- and accent-insensitive search: `ha` finds `Hà`. */
export function matchesText(keyword: string, ...values: Array<string | null | undefined>): boolean {
  const needle = slugify(keyword, 500);
  return !needle || values.some((value) => value && slugify(value, 2000).includes(needle));
}
