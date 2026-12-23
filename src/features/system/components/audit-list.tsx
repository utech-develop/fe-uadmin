import {
  BellIcon,
  DatabaseIcon,
  KeyRoundIcon,
  ServerIcon,
  SettingsIcon,
  TriangleAlertIcon,
  UserRoundCogIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { AuditEntry } from "@/shared/api/contract";
import { ItemList, ItemRow, ToneIcon, type IconTone } from "@/shared/ui/item-list";
import { formatDateTime } from "@/shared/utils/format";

const ICONS: Record<string, [IconTone, ReactNode]> = {
  ACCOUNT: ["primary", <UserRoundCogIcon key="icon" />],
  AUTH: ["info", <KeyRoundIcon key="icon" />],
  SETTING: ["warning", <SettingsIcon key="icon" />],
  NOTIFICATION: ["primary", <BellIcon key="icon" />],
  DATA: ["primary", <DatabaseIcon key="icon" />],
  SYSTEM: ["warning", <TriangleAlertIcon key="icon" />],
};

/** Latest entries of the activity log, newest first. On the page of one account `accountId` hides that name. */
export function AuditList({ entries, accountId }: { entries: AuditEntry[]; accountId?: number }) {
  const t = useTranslations("system");
  return (
    <ItemList>
      {entries.map((entry) => {
        const [tone, icon] = ICONS[entry.kind] ?? ["muted", <ServerIcon key="icon" />];
        const isOwn = accountId !== undefined && entry.actorId === accountId;
        return (
          <ItemRow
            key={entry.id}
            media={<ToneIcon tone={tone}>{icon}</ToneIcon>}
            title={isOwn ? entry.action : `${entry.actorName ?? t("theSystem")} · ${entry.action}`}
            detail={entry.detail}
            trailing={
              <time dateTime={entry.at} className="text-[13px] text-muted-foreground tabular-nums">
                {formatDateTime(entry.at)}
              </time>
            }
          />
        );
      })}
    </ItemList>
  );
}
