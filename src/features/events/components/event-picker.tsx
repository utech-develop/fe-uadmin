"use client";

import { useTranslations } from "next-intl";

import type { TravelEvent } from "@/shared/api/contract";
import { NativeSelectOption } from "@/shared/ui/native-select";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { formatDate } from "@/shared/utils/format";

/** Chooses one event from a list that may be long. */
export function EventPicker({
  events,
  value,
  onValueChange,
}: {
  events: TravelEvent[];
  value: string;
  onValueChange: (code: string) => void;
}) {
  const t = useTranslations("events");
  return (
    <SearchableSelect
      aria-label={t("event")}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      className="w-full max-w-120"
    >
      {events.map((event) => (
        <NativeSelectOption key={event.id} value={event.code ?? ""}>
          {event.name} · {formatDate(event.startAt)}
        </NativeSelectOption>
      ))}
    </SearchableSelect>
  );
}
