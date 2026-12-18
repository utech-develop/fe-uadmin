"use client";

import { CheckIcon, ChevronDownIcon, SendIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import type { Attendance, EventStop, Participant, TravelEvent } from "@/shared/api/contract";
import { ATTENDANCE_STATUSES, type AttendanceStatus } from "@/shared/api/enums";
import { Can } from "@/shared/auth";
import { usePermission } from "@/shared/auth/use-permission";
import { stopTime, type StopState } from "@/shared/data/events";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { DescriptionList } from "@/shared/ui/description-list";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { LoadMore } from "@/shared/ui/load-more";
import { PageColumns } from "@/shared/ui/page-columns";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { PhoneLink } from "@/shared/ui/phone-link";
import { ProgressBar } from "@/shared/ui/progress-bar";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusBadge } from "@/shared/ui/status-badge";
import { formatDate, formatTime, matchesText } from "@/shared/utils/format";

import { useAttendanceQuery, useMarkAttendance, useParticipantsQuery, useScanTicket } from "../api/queries";
import { ReminderDialog } from "./reminder-dialog";
import { TicketScanner } from "./ticket-scanner";

type Show = "missing" | "here" | "away" | "all";
const PAGE = 40;
const isHere = (row: Attendance | undefined) => row?.status === "PRESENT" || row?.status === "LATE";

function MarkButtons({
  name,
  current,
  onMark,
}: {
  name: string;
  current: Attendance | undefined;
  onMark: (status: AttendanceStatus) => void;
}) {
  const t = useTranslations("events");
  const statusLabel = useEnumLabel("attendanceStatus");
  return (
    <>
      {isHere(current) ? null : (
        <Button size="sm" onClick={() => onMark("PRESENT")} aria-label={t("markHereFor", { name })}>
          <CheckIcon aria-hidden="true" />
          {t("markHere")}
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" aria-label={t("otherStatusFor", { name })}>
            {t("otherStatus")}
            <ChevronDownIcon aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {ATTENDANCE_STATUSES.filter((status) => status !== current?.status).map((status) => (
            <DropdownMenuItem key={status} onSelect={() => onMark(status)}>
              {statusLabel(status)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

/** Check-in at one stop: who is here, who is missing and how to reach them. Refreshes itself while the stop is open. */
export function CheckInBoard({ event, stop, state }: { event: TravelEvent; stop: EventStop; state: StopState }) {
  const t = useTranslations("events");
  const tCommon = useTranslations("common");
  const methodLabel = useEnumLabel("attendanceMethod");
  const errorMessage = useApiErrorMessage();
  const canMark = usePermission("checkin:update");
  const isLive = state === "now";
  const participants = useParticipantsQuery(event.id);
  const attendance = useAttendanceQuery(event.id, stop.id, isLive);
  const mark = useMarkAttendance(event.id, stop.id);
  const scan = useScanTicket(event.id, stop.id);
  const [show, setShow] = useState<Show>("missing");
  const [keyword, setKeyword] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const people = participants.data ?? [];
  const rows = new Map(attendance.data?.map((row) => [row.participantId, row]));
  const groupOf = (person: Participant): Exclude<Show, "all"> => {
    const row = rows.get(person.id);
    if (!row) return "missing";
    return isHere(row) ? "here" : "away";
  };
  const groups = Object.groupBy(people, groupOf);
  const count = (group: Exclude<Show, "all">) => groups[group]?.length ?? 0;
  const found = people
    .filter((person) => show === "all" || groupOf(person) === show)
    .filter(
      (person) =>
        matchesText(keyword, person.fullName, person.ticketCode) || (keyword && person.phone?.includes(keyword.trim())),
    )
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "vi"));
  const shown = found.slice(0, limit);
  const here = count("here");
  const byQr = people.filter((person) => isHere(rows.get(person.id)) && rows.get(person.id)?.method === "QR").length;
  const time = stopTime(stop);

  function markOne(person: Participant, status: AttendanceStatus) {
    mark.mutate({ participantId: person.id, status }, { onError: (error) => toast.error(errorMessage(error)) });
  }

  const list = (
    <Panel accent={isLive}>
      <PanelHeader
        title={stop.name}
        description={[time && `${formatDate(time)} ${formatTime(time)}`, stop.address].filter(Boolean).join(" · ")}
        badges={
          <Badge variant={isLive ? "live" : state === "past" ? "neutral" : "default"}>{t(`stopState_${state}`)}</Badge>
        }
      />
      <div className="flex flex-wrap items-center gap-2.5 border-b px-4.5 py-3">
        <SegmentedControl<Show>
          label={t("status")}
          options={[
            { value: "missing", label: t("missing"), count: count("missing") },
            { value: "here", label: t("here"), count: here },
            { value: "away", label: t("away"), count: count("away") },
            { value: "all", label: tCommon("all"), count: people.length },
          ]}
          value={show}
          onValueChange={(value) => {
            setShow(value);
            setLimit(PAGE);
          }}
        />
        <SearchInput
          label={t("searchPerson")}
          placeholder={t("searchPersonPlaceholder")}
          value={keyword}
          onChange={(changed) => setKeyword(changed.target.value)}
          className="sm:ml-auto sm:max-w-70"
        />
      </div>
      <QueryState<unknown> query={participants.error ? participants : attendance} rows={6}>
        {() =>
          shown.length ? (
            <>
              <ItemList>
                {shown.map((person) => {
                  const row = rows.get(person.id);
                  return (
                    <ItemRow
                      key={person.id}
                      media={<InitialsAvatar name={person.fullName} tone={isHere(row) ? "accent" : "muted"} />}
                      title={person.fullName}
                      detail={
                        row
                          ? [formatTime(row.checkedAt), methodLabel(row.method)].filter(Boolean).join(" · ")
                          : (person.ticketCode ?? undefined)
                      }
                      trailing={
                        <>
                          {row ? <StatusBadge name="attendanceStatus" value={row.status} /> : null}
                          {person.phone && !isHere(row) ? (
                            <PhoneLink phone={person.phone} name={person.fullName} />
                          ) : null}
                          {canMark ? (
                            <MarkButtons
                              name={person.fullName}
                              current={row}
                              onMark={(status) => markOne(person, status)}
                            />
                          ) : null}
                        </>
                      }
                    />
                  );
                })}
              </ItemList>
              {found.length > PAGE ? (
                <LoadMore shown={shown.length} total={found.length} onLoadMore={() => setLimit(limit + PAGE)} />
              ) : null}
            </>
          ) : people.length === 0 ? (
            <EmptyState title={t("noPeople")} description={t("noPeopleHint")} />
          ) : show === "missing" && !keyword ? (
            <EmptyState icon={<CheckIcon strokeWidth={1.5} />} title={t("allHere")} description={t("allHereHint")} />
          ) : (
            <EmptyState title={tCommon("noMatch")} description={tCommon("noMatchHint")} />
          )
        }
      </QueryState>
    </Panel>
  );

  const presentText = t("presentOf", { present: here, total: people.length });
  return (
    <PageColumns
      stickyAside
      aside={
        <>
          <Panel>
            <PanelBody className="flex flex-col gap-3">
              <p className="flex items-baseline gap-2">
                <span className="text-4xl leading-none font-semibold tabular-nums">{here}</span>
                <span className="text-muted-foreground">{t("ofPresent", { total: people.length })}</span>
              </p>
              <ProgressBar value={here} max={people.length} label={t("here")} valueText={presentText} />
              <DescriptionList
                items={[
                  { label: t("byTicket"), value: byQr },
                  { label: t("byHand"), value: here - byQr },
                  { label: t("away"), value: count("away") },
                  { label: t("missing"), value: count("missing") },
                ]}
              />
              {count("missing") > 0 ? (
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
                      <Button variant="outline">
                        <SendIcon aria-hidden="true" />
                        {t("remindMissing", { count: count("missing") })}
                      </Button>
                    }
                  />
                </Can>
              ) : null}
            </PanelBody>
          </Panel>
          {canMark ? <TicketScanner onScan={(code) => scan.mutate(code)} /> : null}
        </>
      }
    >
      {list}
    </PageColumns>
  );
}
