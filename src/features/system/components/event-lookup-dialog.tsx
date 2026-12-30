"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import type { TravelEvent } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { isMissingEndpoint } from "@/shared/data/system";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useNow } from "@/shared/hooks/use-now";
import { Button } from "@/shared/ui/button";
import { DescriptionList } from "@/shared/ui/description-list";
import { EventTimingBadge } from "@/shared/ui/event-timing-badge";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { TextField } from "@/shared/ui/form/form-fields";
import { PhoneLink } from "@/shared/ui/phone-link";
import { TextLink } from "@/shared/ui/text-link";

import { useFindEvent } from "../api/queries";
import { createEventCodeSchema, eventDates, type EventCodeInput } from "../types/system";
import { NotifyDialog } from "./notify-dialog";

function FoundEvent({ event }: { event: TravelEvent }) {
  const t = useTranslations("system.eventLookup");
  const tEvents = useTranslations("events");
  const kindLabel = useEnumLabel("eventKind");
  const now = useNow();
  const canNotify = usePermission("system.account:manage");
  return (
    <section aria-label={event.name} className="mt-5 flex flex-col gap-4 border-t pt-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <h3 className="font-semibold">{event.name}</h3>
        <EventTimingBadge event={event} now={now} />
      </div>
      <DescriptionList
        items={[
          { label: t("kind"), value: kindLabel(event.kind) },
          { label: tEvents("time"), value: eventDates(event) },
          { label: tEvents("meetingPoint"), value: event.meetingPoint || "—" },
          {
            label: t("owner"),
            value: event.companyId ? (
              <TextLink href={`/admin/organizations/${event.companyId}`}>
                {t("companyNumber", { id: event.companyId })}
              </TextLink>
            ) : (
              t("accountNumber", { id: event.ownerUserId ?? "—" })
            ),
          },
          { label: tEvents("contact"), value: event.contactName || "—" },
          ...(event.contactPhone
            ? [{ label: t("phone"), value: <PhoneLink phone={event.contactPhone} name={event.contactName ?? ""} /> }]
            : []),
        ]}
      />
      {canNotify && event.ownerUserId ? (
        <div>
          <NotifyDialog
            name={t("ownerOf", { code: event.code })}
            target={{
              ...{ userId: event.ownerUserId, companyId: event.companyId, category: "EVENT" },
              ...{ linkUrl: `/events/${event.code}`, refType: "EVENT", refId: event.id },
            }}
          />
        </div>
      ) : null}
    </section>
  );
}

/** Opens any event by its code, also one the list does not have. */
export function EventLookupDialog() {
  const t = useTranslations("system.eventLookup");
  const tv = useTranslations("validation");
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<TravelEvent | null>(null);
  const find = useFindEvent();
  const schema = useMemo(() => createEventCodeSchema(tv), [tv]);
  const form = useForm<EventCodeInput>({ resolver: zodResolver(schema), defaultValues: { code: "" } });
  const changeOpen = (next: boolean) => {
    if (next) {
      form.reset();
      setFound(null);
    }
    setOpen(next);
  };
  const onSubmit = useFormSubmit(form, async ({ code }) => {
    setFound(null);
    try {
      setFound(await find.mutate(code));
    } catch (error) {
      if (!isMissingEndpoint(error)) throw error;
      form.setError("code", { message: t("notFound") }, { shouldFocus: true });
    }
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={changeOpen}
      trigger={
        <Button variant="outline">
          <SearchIcon aria-hidden="true" />
          {t("open")}
        </Button>
      }
      title={t("open")}
      description={t("hint")}
      submitLabel={t("submit")}
      isPending={find.isPending}
      onSubmit={onSubmit}
    >
      <TextField control={form.control} name="code" label={t("code")} autoComplete="off" maxLength={60} required />
      <div aria-live="polite">{found ? <FoundEvent event={found} /> : null}</div>
    </FormDialog>
  );
}
