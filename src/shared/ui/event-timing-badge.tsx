"use client";

import { useTranslations } from "next-intl";

import { eventTiming } from "@/shared/data/events";
import { Badge } from "@/shared/ui/badge";
import { StatusBadge } from "@/shared/ui/status-badge";
import { daysFromToday } from "@/shared/utils/format";

/** Where an event is now. One that has not started shows the days left, amber from two days before. */
export function EventTimingBadge({ event, now }: { event: Parameters<typeof eventTiming>[0]; now: number }) {
  const t = useTranslations("events");
  const timing = eventTiming(event, now);
  if (timing !== "upcoming" || !event.startAt) return <StatusBadge name="eventTiming" value={timing} />;
  const days = daysFromToday(event.startAt);
  return <Badge variant={days <= 2 ? "warning" : "neutral"}>{t("inDays", { count: days })}</Badge>;
}
