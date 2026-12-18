"use client";

import { MessageSquareIcon, SmartphoneIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import type { EventReminder, EventStop, TravelEvent } from "@/shared/api/contract";
import { Can } from "@/shared/auth";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { ItemList, ItemRow, ToneIcon } from "@/shared/ui/item-list";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { formatDateTime } from "@/shared/utils/format";

import { useCancelReminder } from "../api/queries";

export type ReminderEntry = { reminder: EventReminder; event: TravelEvent; stops: EventStop[] | undefined };

/** Upcoming reminders first by time, then the ones already sent, newest first. */
export function sortReminders<T extends { reminder: EventReminder }>(entries: T[]): T[] {
  const waiting = (entry: T) => entry.reminder.status !== "SENT" && entry.reminder.status !== "CANCELLED";
  return [...entries].sort((a, b) => {
    if (waiting(a) !== waiting(b)) return waiting(a) ? -1 : 1;
    const order = (a.reminder.scheduledAt ?? "").localeCompare(b.reminder.scheduledAt ?? "");
    return waiting(a) ? order : -order;
  });
}

/** Reminders that were sent or will be. `showEvent` names the event when the list spans several. */
export function ReminderList({ entries, showEvent = false }: { entries: ReminderEntry[]; showEvent?: boolean }) {
  const t = useTranslations("events");
  const targetLabel = useEnumLabel("reminderTarget");
  const channelLabel = useEnumLabel("reminderChannel");
  const cancel = useCancelReminder();
  return (
    <ItemList>
      {entries.map(({ reminder, event, stops }) => {
        const stop = stops?.find((item) => item.id === reminder.stopId);
        return (
          <ItemRow
            key={reminder.id}
            media={
              <ToneIcon tone={reminder.status === "CANCELLED" ? "muted" : "primary"}>
                {reminder.channel === "SMS" ? <MessageSquareIcon /> : <SmartphoneIcon />}
              </ToneIcon>
            }
            title={reminder.message}
            detail={
              <>
                {showEvent ? (
                  <>
                    <TextLink href={`/events/${event.code}/notifications`}>{event.name}</TextLink>
                    {" · "}
                  </>
                ) : null}
                {[
                  formatDateTime(reminder.sentAt ?? reminder.scheduledAt),
                  channelLabel(reminder.channel),
                  targetLabel(reminder.target),
                  stop?.name,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </>
            }
            trailing={
              <>
                <StatusBadge name="reminderStatus" value={reminder.status} />
                {reminder.status === "SCHEDULED" ? (
                  <Can permission="notification:send">
                    <ConfirmDialog
                      trigger={
                        <Button
                          size="sm"
                          variant="outline"
                          aria-label={t("reminderCancelFor", { message: reminder.message ?? "" })}
                        >
                          {t("reminderCancel")}
                        </Button>
                      }
                      title={t("reminderCancelTitle")}
                      description={t("reminderCancelHint", { time: formatDateTime(reminder.scheduledAt) })}
                      confirmLabel={t("reminderCancel")}
                      destructive
                      onConfirm={() =>
                        cancel.run({ eventId: event.id, reminderId: reminder.id }, t("reminderCancelled"))
                      }
                    />
                  </Can>
                ) : null}
              </>
            }
          />
        );
      })}
    </ItemList>
  );
}
