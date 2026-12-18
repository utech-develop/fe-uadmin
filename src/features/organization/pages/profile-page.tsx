"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, CircleDashedIcon, Loader2Icon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { Company } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { isVerified, useCompanyQuery } from "@/shared/data/company";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { DescriptionList } from "@/shared/ui/description-list";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { FieldGroup } from "@/shared/ui/field";
import { TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { OrgLogo } from "@/shared/ui/org-logo";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";

import { useDocumentsQuery, useSaveProfile } from "../api/queries";
import { DocumentsPanel } from "../components/documents-panel";
import {
  createProfileSchema,
  latestDocument,
  profileDefaults,
  REQUIRED_DOCUMENTS,
  safeUrl,
  type ProfileInput,
} from "../types/organization";

/** For roles that may not edit: greyed-out inputs are hard to read. */
function ProfileView({ company }: { company: Company }) {
  const t = useTranslations("organization");
  return (
    <Panel>
      <PanelHeader title={t("general")} />
      <PanelBody>
        <OrgLogo name={company.name} src={safeUrl(company.logoUrl)} />
        <DescriptionList
          items={(["name", "slug", "hotline", "email", "taxCode", "address"] as const).map((key) => ({
            label: t(key),
            value: company[key] || "—",
          }))}
        />
        {company.description ? (
          <p className="border-t pt-4 whitespace-pre-line text-foreground-soft">{company.description}</p>
        ) : null}
      </PanelBody>
    </Panel>
  );
}

function ProfileForm({ company }: { company: Company }) {
  const t = useTranslations("organization");
  const tv = useTranslations("validation");
  const tCommon = useTranslations("common");
  const save = useSaveProfile();
  const schema = useMemo(() => createProfileSchema(tv), [tv]);
  const form = useForm<ProfileInput>({ resolver: zodResolver(schema), defaultValues: profileDefaults(company) });
  const { control, reset } = form;
  const { isDirty, isSubmitting } = form.formState;
  useUnsavedChanges(isDirty && !isSubmitting, t("leaveProfile"));
  const [name, logoUrl] = useWatch({ control, name: ["name", "logoUrl"] });
  const onSubmit = useFormSubmit(form, async (values) => {
    await save.mutate(values);
    reset(values);
    toast.success(tCommon("saved"));
  });
  return (
    <form onSubmit={onSubmit} noValidate>
      <Panel>
        <PanelHeader title={t("general")} description={t("generalHint")} />
        <PanelBody>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField control={control} name="name" label={t("name")} maxLength={200} required />
              <TextField
                control={control}
                name="slug"
                label={t("slug")}
                description={t("slugHint")}
                maxLength={80}
                required
              />
              <TextField control={control} name="hotline" label={t("hotline")} type="tel" required />
              <TextField control={control} name="email" label={t("email")} type="email" />
              <TextField control={control} name="taxCode" label={t("taxCode")} description={t("taxCodeHint")} />
              <TextField control={control} name="address" label={t("address")} maxLength={300} />
            </div>
            <div className="flex items-start gap-4">
              <OrgLogo name={name} src={safeUrl(logoUrl)} />
              <TextField
                control={control}
                name="logoUrl"
                label={t("logoUrl")}
                description={t("logoUrlHint")}
                type="url"
                placeholder="https://"
                className="flex-1"
              />
            </div>
            <TextareaField
              control={control}
              name="description"
              label={t("about")}
              description={t("aboutHint")}
              rows={5}
              maxLength={4000}
            />
          </FieldGroup>
        </PanelBody>
        <PanelFooter className="justify-end">
          {isDirty ? (
            <Button variant="outline" disabled={isSubmitting} onClick={() => reset()}>
              {t("discard")}
            </Button>
          ) : null}
          <Button type="submit" disabled={!isDirty || isSubmitting}>
            {isSubmitting ? <Loader2Icon aria-hidden="true" className="animate-spin" /> : null}
            {tCommon("save")}
          </Button>
        </PanelFooter>
      </Panel>
    </form>
  );
}

const STEP_ICONS = {
  done: <CheckIcon aria-hidden="true" className="text-primary" />,
  failed: <XIcon aria-hidden="true" className="text-destructive" />,
  todo: <CircleDashedIcon aria-hidden="true" className="text-muted-foreground" />,
};

/** What is left before the company is verified. */
function VerificationPanel({ company }: { company: Company }) {
  const t = useTranslations("organization");
  const kindLabel = useEnumLabel("documentKind");
  const statusLabel = useEnumLabel("reviewStatus");
  const documents = useDocumentsQuery("me");
  const verified = isVerified(company.verifyStatus);
  const steps = REQUIRED_DOCUMENTS.map((kind) => {
    const status = latestDocument(documents.data ?? [], kind)?.status;
    return {
      kind,
      state:
        status === "APPROVED" ? ("done" as const) : status === "REJECTED" ? ("failed" as const) : ("todo" as const),
      note: status ? statusLabel(status) : t("notSent"),
    };
  });
  return (
    <Panel>
      <PanelHeader
        title={t("verification")}
        actions={<StatusBadge name="verifyStatus" value={company.verifyStatus} />}
      />
      <PanelBody>
        {company.verifyStatus === "REJECTED" ? (
          <Callout tone="destructive" title={t("rejectedTitle")}>
            {company.verifyNote ?? t("rejectedHint")}
          </Callout>
        ) : (
          <p className="text-foreground-soft">{verified ? t("verifiedHint") : t("unverifiedHint")}</p>
        )}
        {documents.data ? (
          <ul className="flex flex-col gap-2">
            {steps.map(({ kind, state, note }) => (
              <li key={kind} className="flex items-center gap-2.5 [&>svg]:size-4 [&>svg]:shrink-0">
                {STEP_ICONS[state]}
                <span className="min-w-0 flex-1">{kindLabel(kind)}</span>
                <span className="text-[13px] text-muted-foreground">{note}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </PanelBody>
    </Panel>
  );
}

/** Company profile, also shown on the public portal (ORG-3.1-01, ORG-3.1-02, ORG-3.1-04). */
export function ProfilePage() {
  const canManage = usePermission("organization:manage");
  const tPages = useTranslations("pages");
  const query = useCompanyQuery();
  return (
    <QueryState query={query} rows={8}>
      {(company) => (
        <>
          <PageHeader
            title={tPages("organizationProfile.title")}
            description={tPages("organizationProfile.description")}
          />
          <PageColumns
            aside={
              <>
                <VerificationPanel company={company} />
                <DocumentsPanel company="me" />
              </>
            }
          >
            {canManage ? <ProfileForm company={company} /> : <ProfileView company={company} />}
          </PageColumns>
        </>
      )}
    </QueryState>
  );
}
