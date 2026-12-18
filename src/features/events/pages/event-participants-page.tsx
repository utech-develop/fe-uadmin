"use client";

import { DownloadIcon, FileUpIcon, QrCodeIcon, SendIcon, UserPlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import type { Participant } from "@/shared/api/contract";
import { paginate } from "@/shared/api/paginate";
import { Can } from "@/shared/auth";
import { usePermission } from "@/shared/auth/use-permission";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useKeywordFilter } from "@/shared/hooks/use-keyword-filter";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { PhoneLink } from "@/shared/ui/phone-link";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusBadge } from "@/shared/ui/status-badge";
import { Toolbar, ToolbarActions } from "@/shared/ui/toolbar";
import { formatDate, matchesText } from "@/shared/utils/format";
import { runBatch } from "@/shared/utils/run-batch";
import { downloadXlsx } from "@/shared/utils/xlsx";

import { useAddParticipant, useImportParticipants, useMarkTicketSent, useParticipantsQuery } from "../api/queries";
import { useEvent } from "../components/event-layout";
import { ParticipantDialog } from "../components/participant-dialog";
import { ParticipantImportDialog } from "../components/participant-import-dialog";
import { TicketDialog } from "../components/ticket-dialog";
import { PARTICIPANT_FILTER_DEFAULTS } from "../types/events";

const SHOW = ["", "missing", "unsent"] as const;
/** Without a phone nobody can be called, without an ID a hotel or boat cannot register them. */
const lacking = (person: Participant) => (["phone", "idNumber"] as const).filter((field) => !person[field]);

export function EventParticipantsPage() {
  const t = useTranslations("events");
  const tCommon = useTranslations("common");
  const genderLabel = useEnumLabel("gender");
  const errorMessage = useApiErrorMessage();
  const { event, timing } = useEvent();
  const canManage = usePermission("event:update") && timing !== "done";
  const query = useParticipantsQuery(event.id);
  const add = useAddParticipant(event.id);
  const importRows = useImportParticipants(event.id);
  const sent = useMarkTicketSent(event.id);
  const [ticket, setTicket] = useState<Participant | null>(null);
  const { params, setPage, setSize, setFilters, resetFilters } = useListUrlState({
    filterDefaults: PARTICIPANT_FILTER_DEFAULTS,
    sortableFields: [],
  });
  const { keyword, show } = params.filters ?? PARTICIPANT_FILTER_DEFAULTS;
  const search = useKeywordFilter(keyword, (value) => setFilters({ keyword: value }));

  const people = query.data ?? [];
  const groups: Record<string, Participant[]> = {
    "": people,
    missing: people.filter((person) => lacking(person).length > 0),
    unsent: people.filter((person) => person.ticketStatus !== "SENT"),
  };
  const found = (groups[show] ?? people)
    .filter(
      (person) =>
        matchesText(keyword, person.fullName, person.ticketCode) || Boolean(person.phone?.includes(keyword.trim())),
    )
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "vi"));

  const columns: DataTableColumn<Participant>[] = [
    {
      id: "name",
      header: t("fullName"),
      cell: (person) => (
        <div className="min-w-44">
          <p className="font-medium">{person.fullName}</p>
          <p className="text-[13px] text-muted-foreground">
            {[genderLabel(person.gender), formatDate(person.birthDate)].filter(Boolean).join(" · ") || "—"}
          </p>
        </div>
      ),
    },
    {
      id: "phone",
      header: t("phone"),
      cell: (person) => (person.phone ? <PhoneLink phone={person.phone} name={person.fullName} /> : "—"),
    },
    {
      id: "missing",
      header: t("info"),
      cell: (person) => {
        const fields = lacking(person);
        return fields.length ? (
          <Badge variant="warning">{t("lacking", { fields: fields.map((field) => t(field)).join(", ") })}</Badge>
        ) : (
          <span className="text-muted-foreground">{t("infoComplete")}</span>
        );
      },
    },
    {
      id: "ticket",
      header: t("ticket"),
      cell: (person) => (
        <StatusBadge
          name="ticketStatus"
          value={person.ticketStatus}
          variant={person.ticketStatus === "SENT" ? "default" : "neutral"}
        />
      ),
    },
    {
      id: "actions",
      header: t("actions"),
      className: "text-right",
      cell: (person) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setTicket(person)}
          aria-label={t("ticketOf", { name: person.fullName })}
          disabled={!person.ticketCode}
        >
          <QrCodeIcon aria-hidden="true" />
          {t("viewTicket")}
        </Button>
      ),
    },
  ];

  async function sendAll() {
    const failed = await runBatch(groups.unsent, (person) => sent.mutate(person.id));
    if (failed.length) toast.error(t("ticketsSentSome", { count: failed.length }));
    else toast.success(t("ticketsSent", { count: groups.unsent.length }));
  }

  const addButtons = canManage ? (
    <>
      <ParticipantImportDialog
        existingPhones={new Set(people.flatMap((person) => person.phone ?? []))}
        onImport={async (rows, onProgress) => {
          const failures = await importRows.mutate({ rows, onProgress });
          const added = rows.length - failures.length;
          if (added) toast.success(t("importDone", { count: added }));
          return failures.map(({ item }) => item.fullName);
        }}
        trigger={
          <Button variant="outline">
            <FileUpIcon aria-hidden="true" />
            {t("importAction")}
          </Button>
        }
      />
      <ParticipantDialog
        isPending={add.isPending}
        onSave={async (values) => {
          await add.mutate(values);
          toast.success(t("personAdded", { name: values.fullName }));
        }}
        trigger={
          <Button>
            <UserPlusIcon aria-hidden="true" />
            {t("personAdd")}
          </Button>
        }
      />
    </>
  ) : null;

  const hasFilter = Boolean(keyword || show);
  return (
    <>
      <Toolbar>
        <SegmentedControl
          label={t("filterPeople")}
          options={SHOW.map((value) => ({
            value: value as string,
            label: value ? t(`people_${value}`) : tCommon("all"),
            count: groups[value].length,
          }))}
          value={show}
          onValueChange={(value) => setFilters({ show: value })}
        />
        <SearchInput
          label={t("searchPerson")}
          placeholder={t("searchPersonPlaceholder")}
          value={search.value}
          onChange={search.onChange}
          className="sm:max-w-70"
        />
        <ToolbarActions>
          {people.length ? (
            <Can permission="event:update">
              <Button
                variant="ghost"
                onClick={() =>
                  downloadXlsx(`${event.code}-${t("exportName")}`, [
                    [
                      t("fullName"),
                      t("phone"),
                      t("email"),
                      t("idNumber"),
                      t("birthDate"),
                      t("gender"),
                      t("ticketCode"),
                    ],
                    ...people.map((person) => [
                      ...[person.fullName, person.phone, person.email, person.idNumber],
                      ...[formatDate(person.birthDate), genderLabel(person.gender), person.ticketCode],
                    ]),
                  ])
                }
              >
                <DownloadIcon aria-hidden="true" />
                {t("exportExcel")}
              </Button>
            </Can>
          ) : null}
          {canManage && groups.unsent.length ? (
            <ConfirmDialog
              trigger={
                <Button variant="outline">
                  <SendIcon aria-hidden="true" />
                  {t("sendTickets", { count: groups.unsent.length })}
                </Button>
              }
              title={t("sendTicketsTitle", { count: groups.unsent.length })}
              description={t("sendTicketsHint")}
              confirmLabel={t("sendTicketsConfirm")}
              onConfirm={sendAll}
            />
          ) : null}
          {addButtons}
        </ToolbarActions>
      </Toolbar>
      <DataTable
        caption={t("tabParticipants")}
        columns={columns}
        data={query.data ? paginate(found, params.page, params.size) : undefined}
        getRowId={(person) => String(person.id)}
        onPageChange={setPage}
        onSizeChange={setSize}
        isLoading={query.isPending}
        error={query.error ? errorMessage(query.error) : null}
        onRetry={query.refetch}
        emptyTitle={hasFilter ? tCommon("noMatch") : t("noPeople")}
        emptyDescription={hasFilter ? tCommon("noMatchHint") : t("noPeopleHint")}
        emptyAction={
          hasFilter ? (
            <Button
              variant="outline"
              onClick={() => {
                search.clear();
                resetFilters();
              }}
            >
              {tCommon("clearFilters")}
            </Button>
          ) : undefined
        }
      />
      <TicketDialog
        event={event}
        participant={ticket}
        onClose={() => setTicket(null)}
        isPending={sent.isPending}
        onSent={
          canManage
            ? (person) =>
                void sent.run(person.id, t("ticketMarked", { name: person.fullName })).then(
                  () => setTicket(null),
                  () => undefined,
                )
            : undefined
        }
      />
    </>
  );
}
