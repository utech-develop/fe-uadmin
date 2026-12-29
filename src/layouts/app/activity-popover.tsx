"use client";

import { BellIcon, InfoIcon, SendIcon, TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { AppNotification } from "@/shared/api/contract";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsQuery,
  useUnreadCountQuery,
} from "@/shared/data/notifications";
import { Link } from "@/shared/i18n/navigation";
import type { ShellActivity } from "@/shared/shell/types";
import { Button } from "@/shared/ui/button";
import { ToneIcon, type IconTone } from "@/shared/ui/item-list";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { cn } from "@/shared/utils/cn";
import { formatDateTime } from "@/shared/utils/format";

const KINDS: Record<ShellActivity["kind"], { tone: IconTone; icon: ReactNode }> = {
  sent: { tone: "info", icon: <SendIcon /> },
  alert: { tone: "warning", icon: <TriangleAlertIcon /> },
};

const ROW = "flex w-full gap-3 px-4 py-3 text-left outline-offset-[-2px]! hover:bg-muted";

/** The backend writes these links. Only pages of this app are opened. */
const isOwnPage = (url: string | null): url is string => url !== null && /^\/(?![/\\])/.test(url);

function NotificationRow({ item, onRead }: { item: AppNotification; onRead: () => void }) {
  const t = useTranslations("shell");
  const isUnread = item.readAt === null;
  const content = (
    <>
      <ToneIcon tone={isUnread ? "info" : "muted"}>
        <InfoIcon />
      </ToneIcon>
      <span className="min-w-0 flex-1">
        <span className={cn("block", isUnread && "font-medium")}>{item.title ?? item.body}</span>
        {item.title ? <span className="block text-foreground-soft">{item.body}</span> : null}
        <span className="block text-xs text-muted-foreground">
          {[isUnread ? t("unread") : null, formatDateTime(item.createdAt)].filter(Boolean).join(" · ")}
        </span>
      </span>
    </>
  );
  const read = () => {
    if (isUnread) onRead();
  };
  if (isOwnPage(item.linkUrl)) {
    return (
      <PopoverClose asChild>
        <Link href={item.linkUrl} className={ROW} onClick={read}>
          {content}
        </Link>
      </PopoverClose>
    );
  }
  // Nothing to open: pressing an unread one only marks it as read.
  return isUnread ? (
    <button type="button" className={ROW} onClick={read}>
      {content}
    </button>
  ) : (
    <div className="flex gap-3 px-4 py-3">{content}</div>
  );
}

/** Mounted while the bell is open, so the list is read only then. */
function MessageSection({ unread }: { unread: number }) {
  const t = useTranslations("shell");
  const notifications = useNotificationsQuery();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const messages = notifications.data ?? [];
  return (
    <section>
      <div className="flex min-h-12 items-center justify-between gap-3 border-b px-4 py-2">
        <h2 className="text-sm font-semibold">{t("notifications")}</h2>
        {unread ? (
          <Button
            variant="ghost"
            size="xs"
            disabled={markAll.isPending}
            onClick={() => void markAll.run(undefined).catch(() => undefined)}
          >
            {t("markAllRead")}
          </Button>
        ) : null}
      </div>
      {messages.length ? (
        <ul className="divide-y">
          {messages.map((item) => (
            <li key={item.id}>
              <NotificationRow item={item} onRead={() => void markRead.run(item.id).catch(() => undefined)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-6 text-center text-muted-foreground">
          {notifications.isPending
            ? t("loadingNotifications")
            : notifications.error
              ? t("notificationsError")
              : t("noNotifications")}
        </p>
      )}
    </section>
  );
}

/** Work waiting for this account, then the messages the backend sent it. `activities` is null where there is no such work. */
export function ActivityPopover({ activities }: { activities: ShellActivity[] | null }) {
  const t = useTranslations("shell");
  const unread = useUnreadCountQuery().data ?? 0;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative border-border text-foreground-soft"
          aria-label={unread ? t("bellUnread", { count: unread }) : t("notifications")}
        >
          <BellIcon aria-hidden="true" className="size-4.5" />
          {unread || activities?.some((item) => item.kind === "alert") ? (
            <span
              aria-hidden="true"
              className="absolute top-2 right-2 size-2 rounded-full bg-destructive ring-2 ring-card"
            />
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={t("notifications")}
        className="max-h-[min(36rem,80dvh)] w-90 max-w-[calc(100vw-2rem)] gap-0 overflow-y-auto p-0"
      >
        {activities ? (
          <section className="border-b">
            <h2 className="border-b px-4 py-3 text-sm font-semibold">{t("activities")}</h2>
            {activities.length ? (
              <ul className="divide-y">
                {activities.map((item) => (
                  <li key={item.id}>
                    <Link href={item.href} className={ROW}>
                      <ToneIcon tone={KINDS[item.kind].tone}>{KINDS[item.kind].icon}</ToneIcon>
                      <div className="min-w-0">
                        <p>{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.meta}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-6 text-center text-muted-foreground">{t("noActivities")}</p>
            )}
          </section>
        ) : null}
        <MessageSection unread={unread} />
      </PopoverContent>
    </Popover>
  );
}
