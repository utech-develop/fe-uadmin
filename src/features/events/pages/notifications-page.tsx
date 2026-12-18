"use client";

import { BellPlusIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { Can } from "@/shared/auth";
import { useSubscriptionQuery } from "@/shared/data/company";
import { eventTiming, remindersOptions, stopsOptions, useEventsQuery, useForEvents } from "@/shared/data/events";
import { useNow } from "@/shared/hooks/use-now";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatGroup } from "@/shared/ui/stat-group";
import { Toolbar } from "@/shared/ui/toolbar";
import { daysFromToday } from "@/shared/utils/format";

import { EventPicker } from "../components/event-picker";
import { ReminderDialog } from "../components/reminder-dialog";
import { ReminderList, sortReminders, type ReminderEntry } from "../components/reminder-list";

type Show = "all" | "waiting" | "sent";
const isWaiting = ({ reminder }: ReminderEntry) => reminder.status === "SCHEDULED" || reminder.status === "PENDING";

/** Reminders of every event that is running, coming, or ended within a month. */
export function NotificationsPage() {
  const t = useTranslations("events");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const format = useFormatter();
  const now = useNow();
  const [show, setShow] = useState<Show>("all");
  const [picked, setPicked] = useState("");
  const query = useEventsQuery();
  const subscription = useSubscriptionQuery();
  const events = (query.data ?? []).filter(
    (event) => eventTiming(event, now) !== "done" || (event.endAt !== null && daysFromToday(event.endAt) > -30),
  );
  const open = events.filter((event) => ["live", "upcoming"].includes(eventTiming(event, now)));
  const target = open.find((event) => event.code === picked) ?? open[0];
  const ids = events.map((event) => event.id);
  const reminders = useForEvents(ids, remindersOptions);
  const stops = useForEvents(ids, stopsOptions);

  const entries: ReminderEntry[] = events.flatMap((event) =>
    (reminders.byEvent.get(event.id) ?? []).map((reminder) => ({
      reminder,
      event,
      stops: stops.byEvent.get(event.id),
    })),
  );
  const waiting = entries.filter(isWaiting);
  const sent = entries.filter(({ reminder }) => reminder.status === "SENT");
  const shown = { all: entries, waiting, sent }[show];
  const balance = subscription.data?.smsBalance;

  return (
    <>
      <PageHeader title={tPages("notifications.title")} description={tPages("notifications.description")} />
      <StatGroup
        stats={[
          { label: t("statWaiting"), value: waiting.length },
          { label: t("statSent"), value: sent.length, hint: t("last30Days") },
          ...(balance != null
            ? [
                {
                  label: t("statSms"),
                  value: format.number(balance),
                  hint: balance < 100 ? t("smsLow") : t("smsLeft"),
                  hintTone: balance < 100 ? ("destructive" as const) : undefined,
                },
              ]
            : []),
        ]}
      />
      {target ? (
        <Can permission="notification:send">
          <Panel>
            <PanelHeader title={t("reminderNew")} description={t("reminderNewHint")} />
            <PanelBody className="flex-row flex-wrap items-center gap-2.5">
              <EventPicker events={open} value={target.code ?? ""} onValueChange={setPicked} />
              <ReminderDialog
                key={target.id}
                event={target}
                trigger={
                  <Button>
                    <BellPlusIcon aria-hidden="true" />
                    {t("reminderWrite")}
                  </Button>
                }
              />
            </PanelBody>
          </Panel>
        </Can>
      ) : null}
      <Toolbar>
        <SegmentedControl<Show>
          label={t("status")}
          value={show}
          onValueChange={setShow}
          options={[
            { value: "all", label: tCommon("all"), count: entries.length },
            { value: "waiting", label: t("statWaiting"), count: waiting.length },
            { value: "sent", label: t("statSent"), count: sent.length },
          ]}
        />
      </Toolbar>
      <Panel>
        <PanelHeader title={t("reminders")} count={shown.length} />
        {reminders.error ? (
          <Callout tone="warning" className="m-4">
            {t("someMissing")}
          </Callout>
        ) : null}
        <QueryState query={reminders.isPending && ids.length ? { ...query, data: undefined } : query} rows={4}>
          {() =>
            shown.length ? (
              <ReminderList entries={sortReminders(shown)} showEvent />
            ) : (
              <EmptyState title={t("noReminders")} description={t("noRemindersHint")} />
            )
          }
        </QueryState>
      </Panel>
    </>
  );
}
