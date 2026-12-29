"use client";

import { useEnumLabel, type EnumName } from "@/shared/hooks/use-enum-label";
import { Badge, type BadgeVariant } from "@/shared/ui/badge";

/** One look per status word, so "Chờ duyệt" is amber on every screen. */
const VARIANTS: Record<string, BadgeVariant> = {
  live: "live",
  upcoming: "default",
  done: "neutral",
  cancelled: "destructive",
  ACTIVE: "default",
  APPROVED: "default",
  CLOSED: "neutral",
  CONFIRMED: "info",
  DOING: "warning",
  DONE: "default",
  DRAFT: "draft",
  EXPIRED: "neutral",
  FAILED: "destructive",
  FULL: "warning",
  HELD: "warning",
  HIDDEN: "neutral",
  HOLD: "warning",
  INVITED: "warning",
  ISSUED: "default",
  LATE: "warning",
  LEFT: "neutral",
  LOCKED: "destructive",
  ABSENT: "destructive",
  ACCEPTED: "info",
  DEPOSITED: "default",
  LOST: "neutral",
  NEW: "warning",
  QUOTED: "info",
  TICKETED: "default",
  CANCELLED: "neutral",
  EXCUSED: "info",
  ON_LEAVE: "neutral",
  OPEN: "default",
  PAID: "default",
  PENDING: "warning",
  PRESENT: "default",
  PUBLISHED: "default",
  REJECTED: "destructive",
  REQUESTED: "warning",
  SCHEDULED: "info",
  SENT: "default",
  SUBMITTED: "warning",
  SUCCESS: "default",
  TODO: "neutral",
  UNVERIFIED: "warning",
  VERIFIED: "default",
};

/** Translated status of a record. `name` picks the wording, the value picks the colour. */
export function StatusBadge({
  name,
  value,
  variant,
}: {
  name: EnumName;
  value: string | null | undefined;
  /** When the same word needs another tone here. */
  variant?: BadgeVariant;
}) {
  const label = useEnumLabel(name);
  if (!value) return null;
  return <Badge variant={variant ?? VARIANTS[value] ?? "neutral"}>{label(value)}</Badge>;
}
