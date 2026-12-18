import { formatDate, formatTime } from "@/shared/utils/format";

/** `20/12/2026 06:30 – 22/12/2026 19:00`, or one date with two times for a single day. */
export function eventPeriod(event: { startAt: string | null; endAt: string | null }): string {
  const [from, to] = [formatDate(event.startAt), formatDate(event.endAt)];
  if (!from) return "";
  if (!to || from === to) return `${from}, ${formatTime(event.startAt)}${to ? `–${formatTime(event.endAt)}` : ""}`;
  return `${from} ${formatTime(event.startAt)} – ${to} ${formatTime(event.endAt)}`;
}
