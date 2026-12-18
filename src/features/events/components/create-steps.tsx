"use client";

import { FileUpIcon, MapPinPlusIcon, PencilIcon, Trash2Icon, UserPlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";

import { EVENT_KINDS } from "@/shared/api/enums";
import { useCurrentUser, usePermission } from "@/shared/auth/use-permission";
import { useEmployeesQuery } from "@/shared/data/company";
import { usePublishedToursQuery, useTourDeparturesQuery } from "@/shared/data/tours";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { DescriptionList } from "@/shared/ui/description-list";
import { EmptyState } from "@/shared/ui/feedback/states";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/shared/ui/field";
import { TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { NativeSelectOption } from "@/shared/ui/native-select";
import { OptionCards } from "@/shared/ui/option-card";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { addDays, formatDate, formatDateTime, maskPhone, toOffsetDateTime } from "@/shared/utils/format";

import type { EventInput, ParticipantInput, StopInput } from "../types/events";
import { eventPeriod } from "./event-format";
import { ParticipantDialog } from "./participant-dialog";
import { ParticipantImportDialog } from "./participant-import-dialog";
import { StopDialog } from "./stop-dialog";

/** Starts from a published tour: fills in the name, dates and departure. */
function TourSource() {
  const t = useTranslations("events");
  const { setValue, control } = useFormContext<EventInput>();
  const departureId = useWatch({ control, name: "departureId" });
  const tours = usePublishedToursQuery();
  const [tourId, setTourId] = useState("");
  const tour = tours.data?.find((item) => String(item.id) === tourId);
  const departures = useTourDeparturesQuery(tour?.id);
  const open = (departures.data ?? []).filter((item) => item.status === "OPEN" && item.departDate);
  if (!tours.data?.length) return null;

  function pickDeparture(id: string) {
    setValue("departureId", id, { shouldDirty: true });
    const departure = open.find((item) => String(item.id) === id);
    if (!tour || !departure?.departDate) return;
    const last = addDays(departure.departDate, Math.max(0, (tour.durationDays ?? 1) - 1));
    setValue("name", `${tour.title} – ${formatDate(departure.departDate)}`, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("startAt", `${departure.departDate}T06:30`, { shouldDirty: true, shouldValidate: true });
    setValue("endAt", `${last}T19:00`, { shouldDirty: true, shouldValidate: true });
  }

  return (
    <div className="grid gap-4 rounded-md border bg-row-hover p-4 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="event-tour">{t("fromTour")}</FieldLabel>
        <SearchableSelect
          id="event-tour"
          className="w-full"
          value={tourId}
          onChange={(event) => {
            setTourId(event.target.value);
            setValue("departureId", "");
          }}
        >
          <NativeSelectOption value="">{t("fromTourNone")}</NativeSelectOption>
          {tours.data.map((item) => (
            <NativeSelectOption key={item.id} value={String(item.id)}>
              {item.title}
            </NativeSelectOption>
          ))}
        </SearchableSelect>
        <FieldDescription>{t("fromTourHint")}</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="event-departure">{t("departure")}</FieldLabel>
        <SearchableSelect
          id="event-departure"
          className="w-full"
          value={departureId}
          disabled={!tour || !open.length}
          onChange={(event) => pickDeparture(event.target.value)}
        >
          <NativeSelectOption value="">
            {tour && departures.data && !open.length ? t("noDeparture") : t("chooseDeparture")}
          </NativeSelectOption>
          {open.map((item) => (
            <NativeSelectOption key={item.id} value={String(item.id)}>
              {t("departureOption", {
                date: formatDate(item.departDate),
                held: item.seatsHeld ?? 0,
                capacity: item.capacity ?? 0,
              })}
            </NativeSelectOption>
          ))}
        </SearchableSelect>
      </Field>
    </div>
  );
}

export function InfoStep() {
  const t = useTranslations("events");
  const kindLabel = useEnumLabel("eventKind");
  const { control } = useFormContext<EventInput>();
  const kind = useWatch({ control, name: "kind" });
  const canUseTours = usePermission("tour:read");
  return (
    <Panel>
      <PanelHeader title={t("stepInfo")} />
      <PanelBody>
        <FieldGroup>
          <Controller
            control={control}
            name="kind"
            render={({ field }) => (
              <OptionCards
                label={t("kind")}
                options={EVENT_KINDS.map((value) => ({ value, title: kindLabel(value) }))}
                value={field.value}
                onValueChange={field.onChange}
              />
            )}
          />
          {kind === "TOUR" && canUseTours ? <TourSource /> : null}
          <TextField
            control={control}
            name="name"
            label={t("name")}
            placeholder={t("namePlaceholder")}
            maxLength={250}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField control={control} name="startAt" label={t("startAt")} type="datetime-local" required />
            <TextField control={control} name="endAt" label={t("endAt")} type="datetime-local" required />
          </div>
          <TextField
            control={control}
            name="meetingPoint"
            label={t("meetingPoint")}
            placeholder={t("meetingPointPlaceholder")}
            maxLength={300}
          />
          <TextareaField control={control} name="description" label={t("note")} rows={3} maxLength={4000} />
        </FieldGroup>
      </PanelBody>
    </Panel>
  );
}

export function StopsStep() {
  const t = useTranslations("events");
  const tCommon = useTranslations("common");
  const { control, setValue } = useFormContext<EventInput>();
  const [stops, startAt, meetingPoint] = useWatch({ control, name: ["stops", "startAt", "meetingPoint"] });
  const last = stops.at(-1);
  // Times are `YYYY-MM-DDTHH:mm`, so text order is time order.
  const save = (next: StopInput[]) =>
    setValue(
      "stops",
      next.toSorted((a, b) => a.gatherAt.localeCompare(b.gatherAt)),
      { shouldDirty: true },
    );
  const add = (
    <StopDialog
      key={stops.length}
      initial={{ gatherAt: last ? last.endAt || last.gatherAt : startAt, address: last ? "" : meetingPoint }}
      onSave={(values) => save([...stops, values])}
      trigger={
        <Button variant="outline">
          <MapPinPlusIcon aria-hidden="true" />
          {t("stopAdd")}
        </Button>
      }
    />
  );
  return (
    <Panel>
      <PanelHeader
        title={t("stepStops")}
        description={t("stepStopsHint")}
        count={stops.length}
        actions={stops.length ? add : undefined}
      />
      {stops.length ? (
        <ItemList>
          {stops.map((stop, index) => (
            <ItemRow
              key={`${stop.gatherAt}-${stop.name}-${index}`}
              media={
                <span className="w-6 text-right font-semibold text-muted-foreground tabular-nums">{index + 1}</span>
              }
              title={stop.name}
              detail={[formatDateTime(toOffsetDateTime(stop.gatherAt)), stop.address].filter(Boolean).join(" · ")}
              trailing={
                <>
                  {stop.requiresCheckin ? null : <Badge variant="neutral">{t("noCheckin")}</Badge>}
                  <StopDialog
                    initial={stop}
                    onSave={(values) => save(stops.map((item, at) => (at === index ? values : item)))}
                    trigger={
                      <Button variant="ghost" size="icon-sm" aria-label={t("editItem", { name: stop.name })}>
                        <PencilIcon aria-hidden="true" />
                      </Button>
                    }
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${tCommon("remove")}: ${stop.name}`}
                    onClick={() => save(stops.filter((_, at) => at !== index))}
                  >
                    <Trash2Icon aria-hidden="true" />
                  </Button>
                </>
              }
            />
          ))}
        </ItemList>
      ) : (
        <EmptyState title={t("noStops")} description={t("stepOptional")} action={add} />
      )}
    </Panel>
  );
}

const SHOWN_PEOPLE = 50;

export function PeopleStep() {
  const t = useTranslations("events");
  const tCommon = useTranslations("common");
  const { control, setValue } = useFormContext<EventInput>();
  const people = useWatch({ control, name: "participants" });
  const save = (next: ParticipantInput[]) => setValue("participants", next, { shouldDirty: true });
  const actions = (
    <>
      <ParticipantImportDialog
        existingPhones={new Set(people.map((person) => person.phone).filter(Boolean))}
        onImport={(rows) => {
          save([...people, ...rows]);
          return Promise.resolve([]);
        }}
        trigger={
          <Button variant="outline">
            <FileUpIcon aria-hidden="true" />
            {t("importAction")}
          </Button>
        }
      />
      <ParticipantDialog
        onSave={(values) => save([...people, values])}
        trigger={
          <Button variant="outline">
            <UserPlusIcon aria-hidden="true" />
            {t("personAdd")}
          </Button>
        }
      />
    </>
  );
  return (
    <Panel>
      <PanelHeader
        title={t("stepPeople")}
        description={t("stepPeopleHint")}
        count={people.length}
        actions={people.length ? actions : undefined}
      />
      {people.length ? (
        <>
          <ItemList>
            {people.slice(0, SHOWN_PEOPLE).map((person, index) => (
              <ItemRow
                key={`${index}-${person.fullName}`}
                title={person.fullName}
                detail={maskPhone(person.phone) || t("lacking", { fields: t("phone") })}
                trailing={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${tCommon("remove")}: ${person.fullName}`}
                    onClick={() => save(people.filter((_, at) => at !== index))}
                  >
                    <Trash2Icon aria-hidden="true" />
                  </Button>
                }
              />
            ))}
          </ItemList>
          {people.length > SHOWN_PEOPLE ? (
            <p className="border-t px-4.5 py-3 text-muted-foreground">
              {t("importMore", { count: people.length - SHOWN_PEOPLE })}
            </p>
          ) : null}
        </>
      ) : (
        <EmptyState
          title={t("noPeople")}
          description={t("stepOptional")}
          action={<div className="flex flex-wrap justify-center gap-2">{actions}</div>}
        />
      )}
    </Panel>
  );
}

export function ContactStep() {
  const t = useTranslations("events");
  const kindLabel = useEnumLabel("eventKind");
  const isOrg = useCurrentUser().user?.accountType === "org";
  const employees = useEmployeesQuery();
  const { control, setValue, getValues } = useFormContext<EventInput>();
  const values = getValues();
  const period = eventPeriod({ startAt: toOffsetDateTime(values.startAt), endAt: toOffsetDateTime(values.endAt) });
  return (
    <>
      <Panel>
        <PanelHeader title={t("stepContact")} description={t("stepContactHint")} />
        <PanelBody>
          <FieldGroup>
            {isOrg && employees.data?.length ? (
              <Field>
                <FieldLabel htmlFor="event-contact-employee">{t("contactFromStaff")}</FieldLabel>
                <SearchableSelect
                  id="event-contact-employee"
                  className="w-full sm:max-w-100"
                  defaultValue=""
                  onChange={(event) => {
                    const person = employees.data.find((item) => String(item.id) === event.target.value);
                    if (!person) return;
                    setValue("contactName", person.fullName, { shouldDirty: true });
                    setValue("contactPhone", person.phone ?? "", { shouldDirty: true, shouldValidate: true });
                  }}
                >
                  <NativeSelectOption value="">{t("chooseEmployee")}</NativeSelectOption>
                  {employees.data
                    .filter((person) => person.status === "ACTIVE")
                    .map((person) => (
                      <NativeSelectOption key={person.id} value={String(person.id)}>
                        {person.fullName} · {person.code}
                      </NativeSelectOption>
                    ))}
                </SearchableSelect>
              </Field>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField control={control} name="contactName" label={t("contactName")} maxLength={120} />
              <TextField control={control} name="contactPhone" label={t("contactPhone")} type="tel" maxLength={20} />
            </div>
          </FieldGroup>
        </PanelBody>
      </Panel>
      <Panel>
        <PanelHeader title={t("review")} />
        <PanelBody>
          <DescriptionList
            items={[
              { label: t("name"), value: values.name },
              { label: t("kind"), value: kindLabel(values.kind) },
              { label: t("time"), value: period },
              { label: t("meetingPoint"), value: values.meetingPoint || "—" },
              { label: t("tabItinerary"), value: t("stopCount", { count: values.stops.length }) },
              { label: t("people"), value: t("peopleCount", { count: values.participants.length }) },
            ]}
          />
        </PanelBody>
      </Panel>
    </>
  );
}
