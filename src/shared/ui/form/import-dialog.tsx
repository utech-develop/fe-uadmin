"use client";

import { DownloadIcon, FileSpreadsheetIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { FileDropzone } from "@/shared/ui/file-dropzone";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { ProgressBar } from "@/shared/ui/progress-bar";
import { downloadXlsx, readXlsx } from "@/shared/utils/xlsx";

import { FormDialog } from "./form-dialog";

const PREVIEW = 5;

/** One sheet row after checking: `value` when it can be imported, otherwise `problem`. `row` is the number shown in Excel. */
export type ImportRow<T> = { row: number; name: string; detail?: string } & ({ value: T } | { problem: string });

type Props<T> = {
  trigger: ReactNode;
  title: string;
  description: string;
  /** Which columns are needed and how many rows may be sent. */
  limits: string;
  template: { name: string; rows: ReadonlyArray<ReadonlyArray<string>> };
  /** Checks the rows of the first sheet, heading row included. A string is why the whole file is refused. */
  check: (rows: string[][]) => ImportRow<T>[] | string;
  /** Resolves to the names the backend refused; throws nothing. An empty list closes the dialog. */
  onImport: (values: T[], onProgress: (done: number) => void) => Promise<string[]>;
};

/**
 * Import from Excel: the file is read in the browser, the dialog shows what
 * will be added and what is wrong in which row, and only then sends anything.
 */
export function ImportDialog<T>({ trigger, title, description, limits, template, check, onImport }: Props<T>) {
  const t = useTranslations("importFile");
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState<ImportRow<T>[] | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [refused, setRefused] = useState<string[]>([]);

  function reset() {
    setChecked(null);
    setFileError(null);
    setProgress(null);
    setRefused([]);
  }

  async function read(file: File) {
    reset();
    try {
      const result = check(await readXlsx(file));
      if (typeof result === "string") setFileError(result);
      else setChecked(result);
    } catch {
      setFileError(t("unreadable"));
    }
  }

  const valid = (checked ?? []).flatMap((item) => ("value" in item ? [item] : []));
  const problems = (checked ?? []).flatMap((item) => ("problem" in item ? [item] : []));
  const total = valid.length;

  async function submit() {
    if (!total) return;
    setProgress(0);
    const failed = await onImport(
      valid.map((item) => item.value),
      setProgress,
    );
    setProgress(null);
    if (failed.length) {
      setChecked(null);
      setRefused(failed);
    } else setOpen(false);
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) reset();
        setOpen(next);
      }}
      trigger={trigger}
      title={title}
      description={description}
      submitLabel={total ? t("submit", { count: total }) : t("action")}
      isPending={progress !== null}
      submitDisabled={!total}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="flex flex-col gap-4">
        <Button variant="link" className="w-fit px-0" onClick={() => downloadXlsx(template.name, template.rows)}>
          <DownloadIcon aria-hidden="true" />
          {t("template")}
        </Button>
        <FileDropzone
          title={t("drop")}
          description={limits}
          accept=".xlsx"
          maxSizeMb={5}
          disabled={progress !== null}
          onFiles={([file]) => file && void read(file)}
        />
        {fileError ? (
          <Callout tone="destructive" role="alert">
            {fileError}
          </Callout>
        ) : null}
        {refused.length ? (
          <Callout tone="warning" role="alert" title={t("refused", { count: refused.length })}>
            {refused.slice(0, 10).join(", ")}
            {refused.length > 10 ? "…" : ""}
          </Callout>
        ) : null}
        {checked ? (
          <>
            <p role="status" className="flex items-center gap-2 font-medium">
              <FileSpreadsheetIcon aria-hidden="true" className="size-4.5 text-accent-foreground" />
              {t("summary", { valid: total, invalid: problems.length })}
            </p>
            {total ? (
              <div className="rounded-md border">
                <ItemList>
                  {valid.slice(0, PREVIEW).map((item) => (
                    <ItemRow key={item.row} title={item.name} detail={item.detail} />
                  ))}
                </ItemList>
                {total > PREVIEW ? (
                  <p className="border-t px-4.5 py-2 text-[13px] text-muted-foreground">
                    {t("more", { count: total - PREVIEW })}
                  </p>
                ) : null}
              </div>
            ) : null}
            {problems.length ? (
              <Callout tone="warning" title={t("problems", { count: problems.length })}>
                <ul className="mt-1 max-h-40 list-disc overflow-y-auto pl-4">
                  {problems.map((item) => (
                    <li key={item.row}>
                      {t("problemRow", { row: item.row, name: item.name || "—", reason: item.problem })}
                    </li>
                  ))}
                </ul>
              </Callout>
            ) : null}
          </>
        ) : null}
        {progress !== null ? (
          <ProgressBar
            value={progress}
            max={total}
            label={t("importing")}
            valueText={t("progress", { done: progress, total })}
          />
        ) : null}
      </div>
    </FormDialog>
  );
}
