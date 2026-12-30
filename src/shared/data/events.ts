"use client";

import { useQueries, useQuery } from "@tanstack/react-query";

import { api } from "@/shared/api/client";
import type { AttendanceStats, EventReminder, EventStop, Participant, TravelEvent } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";

export const eventKeys = {
  all: ["events"] as const,
  list: ["events", "list"] as const,
  part: (eventId: number, part: string) => ["events", "detail", eventId, part] as const,
  stats: (eventId: number, stopId: number) => ["events", "detail", eventId, "stats", stopId] as const,
};

/** Events of the caller's company, or of the person for a personal account. */
export function useEventsQuery(enabled = true) {
  return useQuery({ queryKey: eventKeys.list, queryFn: () => api.get<TravelEvent[]>("events"), enabled });
}

/**
 * Code of the group (event) made from a departure, by departure id; undefined
 * until the events are read. A cancelled group no longer counts.
 */
export function useDepartureGroupCodes(): ReadonlyMap<number, string> | undefined {
  const events = useEventsQuery(usePermission("event:read"));
  return (
    events.data &&
    new Map(
      events.data.flatMap(({ departureId, status, code }) =>
        departureId !== null && status !== "CANCELLED" ? [[departureId, code] as const] : [],
      ),
    )
  );
}

export const stopsOptions = (eventId: number) => ({
  queryKey: eventKeys.part(eventId, "stops"),
  queryFn: () => api.get<EventStop[]>(`events/${eventId}/stops`),
});
export const participantsOptions = (eventId: number) => ({
  queryKey: eventKeys.part(eventId, "participants"),
  queryFn: () => api.get<Participant[]>(`events/${eventId}/participants`),
});
export const remindersOptions = (eventId: number) => ({
  queryKey: eventKeys.part(eventId, "reminders"),
  queryFn: () => api.get<EventReminder[]>(`events/${eventId}/reminders`),
});
export const statsOptions = (eventId: number, stopId: number) => ({
  queryKey: eventKeys.stats(eventId, stopId),
  queryFn: () => api.get<AttendanceStats>(`events/${eventId}/stops/${stopId}/attendance/stats`),
});

/** One list per event, read in parallel. There is no endpoint across events. */
export function useForEvents<T>(
  eventIds: number[],
  options: (eventId: number) => { queryKey: readonly unknown[]; queryFn: () => Promise<T[]> },
) {
  return useQueries({
    queries: eventIds.map(options),
    combine: (results) => ({
      byEvent: new Map(eventIds.map((id, index) => [id, results[index]?.data])),
      isPending: results.some((result) => result.isPending),
      error: results.find((result) => result.error)?.error ?? null,
    }),
  });
}

export type EventTiming = "live" | "upcoming" | "done" | "cancelled";

/** Where an event is now. The backend has no endpoint that moves an event on, so the clock decides. */
export function eventTiming(event: Pick<TravelEvent, "status" | "startAt" | "endAt">, now = Date.now()): EventTiming {
  if (event.status === "CANCELLED") return "cancelled";
  if (event.endAt && Date.parse(event.endAt) < now) return "done";
  if (event.startAt && Date.parse(event.startAt) > now) return "upcoming";
  return "live";
}

/** Time people are expected at a stop. */
export function stopTime(stop: EventStop): string | null {
  return stop.gatherAt ?? stop.startAt ?? stop.endAt;
}

export function sortStops(stops: readonly EventStop[]): EventStop[] {
  return [...stops].sort(
    (a, b) =>
      (stopTime(a) ?? "").localeCompare(stopTime(b) ?? "") || (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id,
  );
}

/** Check-in opens a little before the gathering time. */
export const CHECK_IN_OPENS_MINUTES = 15;

export type StopState = "past" | "now" | "todo";

/** The last check-in stop that has opened is "now" while the event runs; earlier ones are past. */
export function stopStates(
  event: Pick<TravelEvent, "status" | "startAt" | "endAt">,
  stops: readonly EventStop[],
  now = Date.now(),
): Map<number, StopState> {
  const timing = eventTiming(event, now);
  const sorted = sortStops(stops);
  const opened = (stop: EventStop) => {
    const time = stopTime(stop);
    return time ? Date.parse(time) - CHECK_IN_OPENS_MINUTES * 60_000 <= now : false;
  };
  const current = timing === "live" ? sorted.filter((stop) => stop.requiresCheckin && opened(stop)).at(-1) : undefined;
  return new Map(
    sorted.map((stop) => {
      if (timing === "done") return [stop.id, "past"];
      if (stop === current) return [stop.id, "now"];
      return [stop.id, opened(stop) ? "past" : "todo"];
    }),
  );
}
