"use client";

import { CalendarDaysIcon, SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import { useEmployeesQuery } from "@/shared/data/company";
import { eventTiming, participantsOptions, useEventsQuery, useForEvents } from "@/shared/data/events";
import { usePublishedToursQuery } from "@/shared/data/tours";
import { useNow } from "@/shared/hooks/use-now";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow, ToneIcon } from "@/shared/ui/item-list";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";
import { maskPhone, matchesText } from "@/shared/utils/format";

import { eventPeriod } from "../components/event-format";

const LIMIT = 10;

/** Results of the search box in the top bar. Works without accents, and by phone number or ticket code. */
export function SearchPage() {
  const t = useTranslations("events");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const keyword = (useSearchParams().get("q") ?? "").trim().slice(0, 100);
  const now = useNow();
  const query = useEventsQuery();
  const employees = useEmployeesQuery();
  const tours = usePublishedToursQuery();
  const people = useForEvents(keyword ? (query.data ?? []).map((event) => event.id) : [], participantsOptions);

  const digits = keyword.replace(/\D/g, "");
  const hasPhone = (phone: string | null) => digits.length >= 4 && Boolean(phone?.includes(digits));
  const events = (query.data ?? []).filter((event) => matchesText(keyword, event.name, event.code, event.meetingPoint));
  const participants = (query.data ?? []).flatMap((event) =>
    (people.byEvent.get(event.id) ?? [])
      .filter((person) => matchesText(keyword, person.fullName, person.ticketCode) || hasPhone(person.phone))
      .map((person) => ({ event, person })),
  );
  const staff = (employees.data ?? []).filter(
    (person) => matchesText(keyword, person.fullName, person.code) || hasPhone(person.phone),
  );
  const foundTours = (tours.data ?? []).filter((tour) => matchesText(keyword, tour.title, tour.departFrom));
  const total = events.length + participants.length + staff.length + foundTours.length;

  if (!keyword) {
    return (
      <>
        <PageHeader title={tPages("search.title")} description={tPages("search.description")} />
        <Panel>
          <EmptyState
            icon={<SearchIcon strokeWidth={1.5} />}
            title={t("searchStart")}
            description={t("searchStartHint")}
          />
        </Panel>
      </>
    );
  }
  return (
    <>
      <PageHeader title={t("searchResults", { keyword })} description={t("resultCount", { count: total })} />
      <QueryState query={people.isPending && query.data?.length ? { ...query, data: undefined } : query} rows={6}>
        {() =>
          total === 0 ? (
            <Panel>
              <EmptyState title={tCommon("noMatch")} description={t("searchNoneHint")} />
            </Panel>
          ) : (
            <>
              {events.length ? (
                <Panel>
                  <PanelHeader title={tPages("events.title")} count={events.length} />
                  <ItemList>
                    {events.slice(0, LIMIT).map((event) => (
                      <ItemRow
                        key={event.id}
                        media={
                          <ToneIcon>
                            <CalendarDaysIcon />
                          </ToneIcon>
                        }
                        title={event.name}
                        detail={`${event.code} · ${eventPeriod(event)}`}
                        trailing={<StatusBadge name="eventTiming" value={eventTiming(event, now)} />}
                        href={`/events/${event.code}`}
                      />
                    ))}
                  </ItemList>
                </Panel>
              ) : null}
              {participants.length ? (
                <Panel>
                  <PanelHeader title={t("tabParticipants")} count={participants.length} />
                  <ItemList>
                    {participants.slice(0, LIMIT * 2).map(({ event, person }) => (
                      <ItemRow
                        key={person.id}
                        media={<InitialsAvatar name={person.fullName} />}
                        title={person.fullName}
                        detail={[event.name, maskPhone(person.phone)].filter(Boolean).join(" · ")}
                        href={`/events/${event.code}/participants?keyword=${encodeURIComponent(person.ticketCode ?? person.fullName)}`}
                      />
                    ))}
                  </ItemList>
                </Panel>
              ) : null}
              {foundTours.length ? (
                <Panel>
                  <PanelHeader title={t("tours")} count={foundTours.length} />
                  <ItemList>
                    {foundTours.slice(0, LIMIT).map((tour) => (
                      <ItemRow key={tour.id} title={tour.title} detail={tour.departFrom} href={`/tours/${tour.slug}`} />
                    ))}
                  </ItemList>
                </Panel>
              ) : null}
              {staff.length ? (
                <Panel>
                  <PanelHeader title={tPages("staff.title")} count={staff.length} />
                  <ItemList>
                    {staff.slice(0, LIMIT).map((person) => (
                      <ItemRow
                        key={person.id}
                        media={<InitialsAvatar name={person.fullName} />}
                        title={person.fullName}
                        detail={person.code}
                        trailing={<StatusBadge name="employeeStatus" value={person.status} />}
                        href={`/hr/staff/${person.id}`}
                      />
                    ))}
                  </ItemList>
                </Panel>
              ) : null}
            </>
          )
        }
      </QueryState>
    </>
  );
}
