"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { useCurrentUser } from "@/shared/auth/use-permission";
import { useEmployeesQuery, useLeaveRequestsQuery, usePendingCompaniesQuery } from "@/shared/data/company";
import {
  eventTiming,
  remindersOptions,
  statsOptions,
  stopsOptions,
  stopStates,
  useEventsQuery,
  useForEvents,
} from "@/shared/data/events";
import { useCompanyBookingsQuery, useQuotesQuery } from "@/shared/data/tours";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useNow } from "@/shared/hooks/use-now";
import { addDays, dayKey, formatDate, formatDateTime, todayIso } from "@/shared/utils/format";

import type { ShellActivity, ShellSummary } from "./types";

/** Reminders are read per event, so only the nearest events are looked at. */
const MAX_EVENTS = 5;
const MAX_ACTIVITIES = 8;

/**
 * Menu counters, recent activity and the check-in in progress. Built in the
 * browser from the lists the screens already share, so a slow backend never
 * holds up the page and a mark taken at a stop moves the sidebar card too.
 */
export function useShellSummary(): ShellSummary {
  const t = useTranslations("shell");
  const leaveLabel = useEnumLabel("leaveKind");
  const now = useNow();
  const { user } = useCurrentUser();
  const isWorkspace = user !== null && user.accountType !== "admin" && user.accountType !== "sale";
  const events = useEventsQuery(isWorkspace);
  const requests = useLeaveRequestsQuery();
  const employees = useEmployeesQuery();
  const companies = usePendingCompaniesQuery();
  const bookings = useCompanyBookingsQuery();
  const quotes = useQuotesQuery();

  const today = todayIso();
  const nearest = (events.data ?? [])
    .filter((event) => {
      const timing = eventTiming(event, now);
      return timing === "live" || (timing === "upcoming" && dayKey(event.startAt ?? "") <= addDays(today, 7));
    })
    .sort((a, b) => (a.startAt ?? "").localeCompare(b.startAt ?? ""))
    .slice(0, MAX_EVENTS);
  const ids = nearest.map((event) => event.id);
  const stops = useForEvents(ids, stopsOptions);
  const reminders = useForEvents(ids, remindersOptions);

  const current = nearest
    .flatMap((event) => {
      const rows = stops.byEvent.get(event.id) ?? [];
      const states = stopStates(event, rows, now);
      return rows.filter((stop) => states.get(stop.id) === "now").map((stop) => ({ event, stop }));
    })
    .at(0);
  const stats = useQuery({
    ...statsOptions(current?.event.id ?? 0, current?.stop.id ?? 0),
    enabled: current !== undefined,
    refetchInterval: 60_000,
  });

  const allReminders = nearest.flatMap((event) =>
    (reminders.byEvent.get(event.id) ?? []).map((reminder) => ({ event, reminder })),
  );
  const pendingRequests = (requests.data ?? []).filter((item) => item.status === "PENDING");
  const activities: (ShellActivity & { at: string })[] = [
    ...(companies.data ?? []).map((company) => ({
      id: `company-${company.id}`,
      kind: "alert" as const,
      title: t("activity_company", { name: company.name }),
      meta: t("activity_companyMeta"),
      href: `/admin/organizations/${company.id}`,
      at: "~",
    })),
    ...pendingRequests.map((item) => ({
      id: `request-${item.id}`,
      kind: "alert" as const,
      title: t("activity_request", {
        name: employees.data?.find((person) => person.id === item.employeeId)?.fullName ?? t("activity_someone"),
        kind: leaveLabel(item.kind),
      }),
      meta: formatDate(item.fromAt),
      href: "/hr/attendance?view=requests",
      at: "~",
    })),
    ...allReminders
      .filter(({ reminder }) => reminder.sentAt !== null)
      .map(({ event, reminder }) => ({
        id: `reminder-${reminder.id}`,
        kind: "sent" as const,
        title: t("activity_reminder", { message: reminder.message ?? "" }),
        meta: `${formatDateTime(reminder.sentAt)} · ${event.name}`,
        href: `/events/${event.code}/notifications`,
        at: reminder.sentAt ?? "",
      })),
  ];

  return {
    badges: {
      notifications: allReminders.filter(
        ({ reminder }) => reminder.sentAt === null && reminder.scheduledAt && dayKey(reminder.scheduledAt) === today,
      ).length,
      attendance: pendingRequests.length,
      organizations: companies.data?.length ?? 0,
      bookings: (bookings.data ?? []).filter((booking) => booking.status === "PENDING").length,
      quotes: (quotes.data ?? []).filter((quote) => quote.status === "NEW").length,
    },
    activities: activities.sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_ACTIVITIES),
    liveCheckIn:
      current && stats.data
        ? {
            title: current.stop.name,
            present: (stats.data.present ?? 0) + (stats.data.late ?? 0),
            expected: stats.data.total ?? 0,
            href: `/events/${current.event.code}/itinerary/${current.stop.id}`,
          }
        : null,
  };
}
