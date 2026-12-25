"use client";

import { ExternalLinkIcon, FileTextIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

import type { VerificationRound } from "@/shared/api/contract";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { DescriptionList } from "@/shared/ui/description-list";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow, ToneIcon } from "@/shared/ui/item-list";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";

import { organizationApi } from "../api/organization-api";
import { useDocumentsQuery, useVerificationDocuments } from "../api/queries";
import { parseSnapshot } from "../types/verification";
import { useProfileItems } from "./profile-items";

function FileList({ company }: { company: number }) {
  const t = useTranslations("adminCompany");
  const kindLabel = useEnumLabel("documentKind");
  const query = useVerificationDocuments(company);
  return (
    <Panel>
      <PanelHeader title={t("files")} count={query.data?.length} />
      <QueryState query={query} rows={2}>
        {(files) =>
          files.length ? (
            <ItemList>
              {files.map((file) => (
                <ItemRow
                  key={file.fileId}
                  media={
                    <ToneIcon>
                      <FileTextIcon />
                    </ToneIcon>
                  }
                  title={kindLabel(file.kind)}
                  detail={
                    <span className="break-all">
                      {[file.fileName, file.docNo ? t("docNumber", { number: file.docNo }) : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  }
                  trailing={
                    <span className="flex items-center gap-2">
                      <StatusBadge name="reviewStatus" value={file.status} />
                      <Button asChild variant="ghost" size="icon-sm">
                        <a
                          href={organizationApi.verificationFileUrl(company, file.fileId)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t("openFile", { name: kindLabel(file.kind) })}
                        >
                          <ExternalLinkIcon aria-hidden="true" />
                        </a>
                      </Button>
                    </span>
                  }
                />
              ))}
            </ItemList>
          ) : (
            <EmptyState title={t("noFiles")} />
          )
        }
      </QueryState>
    </Panel>
  );
}

/** The latest verification round as the company sent it: answers and files. */
export function SubmittedProfilePanel({
  company,
  round,
  showReason,
}: {
  company: number;
  round: VerificationRound;
  /** Off when the page already shows why the company was rejected. */
  showReason: boolean;
}) {
  const t = useTranslations("adminCompany");
  const tStep = useTranslations("verification.step");
  const values = useMemo(() => parseSnapshot(round.snapshotJson), [round.snapshotJson]);
  const { legal, contact, about, other } = useProfileItems(values);
  // The round does not say why it was rejected; its papers carry the reason.
  const documents = useDocumentsQuery(company);
  const reason =
    showReason && round.status === "REJECTED"
      ? documents.data?.toSorted((a, b) => b.id - a.id).find((item) => item.status === "REJECTED")?.reviewNote
      : null;
  const sections = [
    { title: tStep("legal"), items: legal },
    { title: tStep("contact"), items: contact },
    { title: tStep("about"), items: about },
    ...(other.length ? [{ title: t("otherInfo"), items: other }] : []),
  ];
  return (
    <>
      <FileList company={company} />
      <Panel>
        <PanelHeader
          title={t("submittedTitle")}
          description={t("submittedRound", { round: round.roundNo })}
          actions={<StatusBadge name="reviewStatus" value={round.status === "SUBMITTED" ? "PENDING" : round.status} />}
        />
        <PanelBody>
          {reason ? (
            <Callout tone="destructive" title={t("rejectedNote")}>
              {reason}
            </Callout>
          ) : null}
          {Object.keys(values).length ? (
            sections.map((section) => (
              <section key={section.title} className="flex flex-col gap-3 border-t pt-4 first:border-t-0 first:pt-0">
                <h3 className="font-semibold">{section.title}</h3>
                <DescriptionList items={section.items} className="shell:grid-cols-[180px_minmax(0,1fr)]" />
              </section>
            ))
          ) : (
            <p className="text-muted-foreground">{t("noSubmittedInfo")}</p>
          )}
        </PanelBody>
      </Panel>
    </>
  );
}
