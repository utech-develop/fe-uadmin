"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLinkIcon, FileTextIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { CompanyDocument } from "@/shared/api/contract";
import { DOCUMENT_KINDS } from "@/shared/api/enums";
import { usePermission } from "@/shared/auth/use-permission";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { SelectField, TextField } from "@/shared/ui/form/form-fields";
import { ToneIcon, ItemList, ItemRow } from "@/shared/ui/item-list";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";
import { daysFromToday, formatDate } from "@/shared/utils/format";

import { useAddDocument, useDocumentsQuery } from "../api/queries";
import {
  createDocumentSchema,
  EXPIRY_WARNING_DAYS,
  safeUrl,
  type CompanyRef,
  type DocumentInput,
} from "../types/organization";

function DocumentDialog() {
  const t = useTranslations("organization");
  const tv = useTranslations("validation");
  const kindLabel = useEnumLabel("documentKind");
  const [open, setOpen] = useState(false);
  const add = useAddDocument();
  const schema = useMemo(() => createDocumentSchema(tv), [tv]);
  const form = useForm<DocumentInput>({
    resolver: zodResolver(schema),
    defaultValues: { kind: "BUSINESS_REG", fileUrl: "", expiryDate: "" },
  });
  const change = (next: boolean) => {
    if (next) form.reset();
    setOpen(next);
  };
  const onSubmit = useFormSubmit(form, async (values) => {
    await add.mutate(values);
    toast.success(t("documentAdded"));
    setOpen(false);
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={change}
      trigger={
        <Button size="sm" variant="outline">
          <PlusIcon aria-hidden="true" />
          {t("addDocument")}
        </Button>
      }
      title={t("addDocument")}
      description={t("addDocumentHint")}
      submitLabel={t("sendDocument")}
      isPending={add.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <SelectField
          control={form.control}
          name="kind"
          label={t("documentKind")}
          options={DOCUMENT_KINDS.map((value) => ({ value, label: kindLabel(value) }))}
          required
        />
        <TextField
          control={form.control}
          name="fileUrl"
          label={t("fileUrl")}
          description={t("fileUrlHint")}
          type="url"
          placeholder="https://"
          required
        />
        <TextField
          control={form.control}
          name="expiryDate"
          label={t("expiryDate")}
          description={t("expiryDateHint")}
          type="date"
          className="sm:max-w-60"
        />
      </FieldGroup>
    </FormDialog>
  );
}

function ExpiryNote({ document }: { document: CompanyDocument }) {
  const t = useTranslations("organization");
  if (!document.expiryDate) return t("noExpiry");
  const days = daysFromToday(document.expiryDate);
  const date = formatDate(document.expiryDate);
  if (days < 0) return <span className="text-destructive">{t("expiredOn", { date })}</span>;
  if (days <= EXPIRY_WARNING_DAYS) return <span className="text-warning">{t("expiresSoon", { date, days })}</span>;
  return t("expiresOn", { date });
}

/**
 * Verification papers of a company, newest first. The company adds them, an administrator opens them.
 * `linkedOnly` leaves out files of a verification round, for a page that shows the round itself.
 */
export function DocumentsPanel({ company, linkedOnly = false }: { company: CompanyRef; linkedOnly?: boolean }) {
  const t = useTranslations("organization");
  const kindLabel = useEnumLabel("documentKind");
  const canAdd = usePermission("organization:manage") && company === "me";
  const query = useDocumentsQuery(company);
  const shown = linkedOnly ? query.data?.filter((item) => item.fileUrl) : query.data;
  if (linkedOnly && !shown?.length) return null;
  return (
    <Panel>
      <PanelHeader title={t("documents")} count={shown?.length} actions={canAdd ? <DocumentDialog /> : undefined} />
      <QueryState query={query} rows={2}>
        {(documents) =>
          documents.length ? (
            <ItemList>
              {[...(shown ?? [])]
                .sort((a, b) => b.id - a.id)
                .map((document) => {
                  const url = safeUrl(document.fileUrl);
                  return (
                    <ItemRow
                      key={document.id}
                      media={
                        <ToneIcon>
                          <FileTextIcon />
                        </ToneIcon>
                      }
                      title={kindLabel(document.kind)}
                      detail={
                        <>
                          <ExpiryNote document={document} />
                          {document.reviewNote ? <span className="block">{document.reviewNote}</span> : null}
                        </>
                      }
                      trailing={
                        <span className="flex items-center gap-2">
                          <StatusBadge name="reviewStatus" value={document.status} />
                          {url ? (
                            <Button asChild variant="ghost" size="icon-sm">
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={t("openDocument", { name: kindLabel(document.kind) })}
                              >
                                <ExternalLinkIcon aria-hidden="true" />
                              </a>
                            </Button>
                          ) : null}
                        </span>
                      }
                    />
                  );
                })}
            </ItemList>
          ) : (
            <EmptyState title={t("noDocuments")} description={canAdd ? t("noDocumentsHint") : undefined} />
          )
        }
      </QueryState>
    </Panel>
  );
}
