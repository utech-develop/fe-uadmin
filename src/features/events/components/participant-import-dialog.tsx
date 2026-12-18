"use client";

import { useTranslations } from "next-intl";
import { useMemo, type ReactNode } from "react";

import { ImportDialog, type ImportRow } from "@/shared/ui/form/import-dialog";
import { maskPhone } from "@/shared/utils/format";

import { createParticipantSchema, type ParticipantInput } from "../types/events";
import { PARTICIPANT_TEMPLATE, toParticipants } from "./participant-sheet";

/** People from Excel. Rows whose phone is already on the event or twice in the file are left out. */
export function ParticipantImportDialog({
  trigger,
  existingPhones,
  onImport,
}: {
  trigger: ReactNode;
  existingPhones: ReadonlySet<string>;
  onImport: (rows: ParticipantInput[], onProgress: (done: number) => void) => Promise<string[]>;
}) {
  const t = useTranslations("events");
  const tv = useTranslations("validation");
  const schema = useMemo(() => createParticipantSchema(tv), [tv]);

  function check(rows: string[][]): ImportRow<ParticipantInput>[] | string {
    const people = toParticipants(rows);
    if (!people) return t("importNoNameColumn");
    const phones = new Set(existingPhones);
    return people.map(({ row, input }) => {
      const base = { row, name: input.fullName, detail: maskPhone(input.phone) || undefined };
      const checked = schema.safeParse(input);
      if (!checked.success) return { ...base, problem: checked.error.issues[0].message };
      if (input.phone && phones.has(input.phone)) return { ...base, problem: t("importDuplicatePhone") };
      if (input.phone) phones.add(input.phone);
      return { ...base, value: checked.data };
    });
  }

  return (
    <ImportDialog
      trigger={trigger}
      title={t("importTitle")}
      description={t("importHint")}
      limits={t("importLimits")}
      template={{ name: t("importTemplateName"), rows: PARTICIPANT_TEMPLATE }}
      check={check}
      onImport={onImport}
    />
  );
}
