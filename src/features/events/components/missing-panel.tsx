"use client";

import { CheckIcon, SendIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type { EventStop, TravelEvent } from "@/shared/api/contract";
import { Can } from "@/shared/auth";
import { usePermission } from "@/shared/auth/use-permission";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { Panel, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { PhoneLink } from "@/shared/ui/phone-link";
import { TextLink } from "@/shared/ui/text-link";

import { useAttendanceQuery, useMarkAttendance, useParticipantsQuery } from "../api/queries";
import { ReminderDialog } from "./reminder-dialog";

const SHOWN = 5;

/** People not checked in yet at the open stop: call them, mark them or remind them all. */
export function MissingPanel({ event, stop }: { event: TravelEvent; stop: EventStop }) {
  const t = useTranslations("events");
  const errorMessage = useApiErrorMessage();
  const canMark = usePermission("checkin:update");
  const participants = useParticipantsQuery(event.id);
  const attendance = useAttendanceQuery(event.id, stop.id, true);
  const mark = useMarkAttendance(event.id, stop.id);
  const checked = new Set(attendance.data?.map((row) => row.participantId));
  const people = participants.data ?? [];
  const missing = people
    .filter((person) => !checked.has(person.id))
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "vi"));
  const isLoaded = Boolean(participants.data && attendance.data);
  const query = participants.error ? participants : attendance;

  if (isLoaded && !people.length) return null;
  return (
    <Panel>
      <PanelHeader
        title={t("missingAt", { stop: stop.name })}
        count={isLoaded ? missing.length : undefined}
        actions={
          missing.length && isLoaded ? (
            <Can permission="notification:send">
              <ReminderDialog
                event={event}
                defaults={{
                  target: "NOT_CHECKED",
                  stopId: String(stop.id),
                  timing: "now",
                  channel: "SMS",
                  message: t("missingMessage", { stop: stop.name }),
                }}
                trigger={
                  <Button size="sm" variant="outline">
                    <SendIcon aria-hidden="true" />
                    {t("remindMissing", { count: missing.length })}
                  </Button>
                }
              />
            </Can>
          ) : undefined
        }
      />
      <QueryState query={{ ...query, data: isLoaded ? missing : undefined }} rows={3}>
        {(list) =>
          list.length ? (
            <ItemList>
              {list.slice(0, SHOWN).map((person) => (
                <ItemRow
                  key={person.id}
                  media={<InitialsAvatar name={person.fullName} tone="muted" />}
                  title={person.fullName}
                  detail={person.ticketCode ?? undefined}
                  trailing={
                    <>
                      {person.phone ? <PhoneLink phone={person.phone} name={person.fullName} /> : null}
                      {canMark ? (
                        <Button
                          size="sm"
                          aria-label={t("markHereFor", { name: person.fullName })}
                          onClick={() =>
                            mark.mutate(
                              { participantId: person.id, status: "PRESENT" },
                              { onError: (error) => toast.error(errorMessage(error)) },
                            )
                          }
                        >
                          <CheckIcon aria-hidden="true" />
                          {t("markHere")}
                        </Button>
                      ) : null}
                    </>
                  }
                />
              ))}
            </ItemList>
          ) : (
            <EmptyState icon={<CheckIcon strokeWidth={1.5} />} title={t("allHere")} description={t("allHereHint")} />
          )
        }
      </QueryState>
      {isLoaded && missing.length > SHOWN ? (
        <PanelFooter>
          <TextLink href={`/events/${event.code}/itinerary/${stop.id}`}>
            {t("seeAllMissing", { count: missing.length })}
          </TextLink>
        </PanelFooter>
      ) : null}
    </Panel>
  );
}
