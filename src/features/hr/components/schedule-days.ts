import type { LeaveRequest, Schedule } from "@/shared/api/contract";
import { dayKey } from "@/shared/utils/format";

export const SCHEDULE_TONES: Record<string, string> = {
  EVENT: "border-primary bg-accent text-accent-foreground",
  SHIFT: "border-info bg-info-soft text-info",
  BUSY: "border-warning bg-warning-soft text-warning",
};

/** Hatching of a day off, for `background-image`. */
export const LEAVE_PATTERN = "repeating-linear-gradient(135deg, var(--border) 0 2px, transparent 2px 7px)";

const spans = (from: string | null, to: string | null, day: string) =>
  from !== null && to !== null && dayKey(from) <= day && dayKey(to) >= day;

export const covers = (item: Schedule, day: string) => spans(item.startAt, item.endAt, day);

/** Approved leave only: a request still waiting does not free the person yet. */
export const isOnLeave = (requests: LeaveRequest[], employeeId: number, day: string) =>
  requests.some(
    (item) =>
      item.employeeId === employeeId &&
      item.kind === "LEAVE" &&
      item.status === "APPROVED" &&
      spans(item.fromAt, item.toAt, day),
  );

const time = (value: string | null) => Date.parse(value ?? "");

/** Two assignments of one person overlap in time on this day. */
export function clashesOn(items: Schedule[], day: string): boolean {
  const own = items.filter((item) => covers(item, day));
  return own.some((a, index) =>
    own
      .slice(index + 1)
      .some(
        (b) =>
          dayKey(new Date(Math.max(time(a.startAt), time(b.startAt)))) <= day &&
          dayKey(new Date(Math.min(time(a.endAt), time(b.endAt)))) >= day &&
          time(a.startAt) < time(b.endAt) &&
          time(b.startAt) < time(a.endAt),
      ),
  );
}

/** Line of each bar so that bars sharing a day do not cover each other. `items` are sorted by start. */
export function lanesOf(items: Schedule[]): number[] {
  const lastDay: string[] = [];
  return items.map((item) => {
    const [first, last] = [dayKey(item.startAt ?? ""), dayKey(item.endAt ?? "")];
    const free = lastDay.findIndex((day) => day < first);
    const lane = free === -1 ? lastDay.length : free;
    lastDay[lane] = last;
    return lane;
  });
}
