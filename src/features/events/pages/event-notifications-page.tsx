"use client";

import { BellPlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Can } from "@/shared/auth";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Panel, PanelHeader } from "@/shared/ui/panel";

import { useRemindersQuery, useStopsQuery } from "../api/queries";
import { useEvent } from "../components/event-layout";
import { ReminderDialog } from "../components/reminder-dialog";
import { ReminderList, sortReminders } from "../components/reminder-list";

export function EventNotificationsPage() {
  const t = useTranslations("events");
  const { event, timing } = useEvent();
  const query = useRemindersQuery(event.id);
  const stops = useStopsQuery(event.id);
  const create =
    timing === "done" ? null : (
      <Can permission="notification:send">
        <ReminderDialog
          event={event}
          trigger={
            <Button>
              <BellPlusIcon aria-hidden="true" />
              {t("reminderNew")}
            </Button>
          }
        />
      </Can>
    );
  return (
    <Panel>
      <PanelHeader
        title={t("reminders")}
        description={t("remindersHint")}
        count={query.data?.length}
        actions={create}
      />
      <QueryState query={query}>
        {(reminders) =>
          reminders.length ? (
            <ReminderList
              entries={sortReminders(reminders.map((reminder) => ({ reminder, event, stops: stops.data })))}
            />
          ) : (
            <EmptyState title={t("noReminders")} description={t("noRemindersHint")} />
          )
        }
      </QueryState>
    </Panel>
  );
}
