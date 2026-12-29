"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import type { UserProfile } from "@/shared/api/contract";
import type { CurrentUser } from "@/shared/auth/types";
import { useCurrentUser } from "@/shared/auth/use-permission";
import { isMissingEndpoint, useProfileQuery } from "@/shared/data/system";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { useRouter } from "@/shared/i18n/navigation";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { DescriptionList } from "@/shared/ui/description-list";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { TextField } from "@/shared/ui/form/form-fields";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { formatDate } from "@/shared/utils/format";
import { rules } from "@/shared/utils/validation";

import { useSaveName } from "../api/profile-api";
import { ChangePhoneButton } from "../components/change-phone-dialog";
import { JoinCompanyPanel } from "../components/join-company-panel";

/** What the session knows, for a backend without the profile endpoint. */
const fromSession = (user: CurrentUser): UserProfile => ({
  id: 0,
  fullName: user.name,
  phone: user.phone ?? null,
  email: user.email || null,
  accountType: user.accountType.toUpperCase(),
  orgRole: user.orgRole?.toUpperCase() ?? null,
  companyName: user.organization?.name ?? null,
  createdAt: null,
});

function NamePanel({ profile }: { profile: UserProfile }) {
  const t = useTranslations("auth.profile");
  const tv = useTranslations("validation");
  const tf = useTranslations("form");
  const { update } = useSession();
  const router = useRouter();
  const save = useSaveName();
  const schema = useMemo(() => z.object({ fullName: rules.requiredText(tv, 100) }), [tv]);
  const form = useForm<{ fullName: string }>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: profile.fullName },
  });
  const { isDirty } = form.formState;
  useUnsavedChanges(isDirty, tf("unsavedConfirm"));
  const onSubmit = useFormSubmit(form, async ({ fullName }) => {
    const saved = await save.mutate(fullName);
    form.reset({ fullName: saved.fullName });
    toast.success(t("saved"));
    // The top bar gets the name from the session, on the server: read it again, then render again.
    await update({});
    router.refresh();
  });
  return (
    <Panel>
      <PanelHeader title={t("account")} />
      <form onSubmit={onSubmit} noValidate>
        <PanelBody>
          <TextField
            control={form.control}
            name="fullName"
            label={t("fullName")}
            autoComplete="name"
            maxLength={100}
            className="max-w-md"
            required
          />
        </PanelBody>
        <PanelFooter className="justify-end">
          <Button type="submit" disabled={!isDirty || save.isPending}>
            {t("save")}
          </Button>
        </PanelFooter>
      </form>
    </Panel>
  );
}

function ProfileBody({ profile, canEdit }: { profile: UserProfile; canEdit: boolean }) {
  const t = useTranslations("auth.profile");
  const tShell = useTranslations("shell");
  const typeLabel = useEnumLabel("systemAccountType");
  const roleLabel = useEnumLabel("employeeRole");
  // Without a role it is the company's own account, not a member of it (ADR 0014).
  const isCompany = profile.accountType === "ORG" && !profile.orgRole;
  const note =
    !isCompany && (profile.accountType === "ORG" || profile.accountType === "ADMIN")
      ? t(`note_${profile.accountType}`)
      : null;
  return (
    <PageColumns
      aside={
        <Panel>
          <div className="flex items-center gap-3 border-b px-4.5 py-4">
            <InitialsAvatar name={profile.fullName} tone="accent" className="size-11 text-base" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{profile.fullName}</p>
              <p className="text-[13px] text-muted-foreground">
                {isCompany ? tShell("accountType_org") : typeLabel(profile.accountType)}
              </p>
            </div>
          </div>
          <PanelBody>
            <DescriptionList
              items={[
                ...(profile.companyName ? [{ label: t("organization"), value: profile.companyName }] : []),
                ...(profile.orgRole ? [{ label: t("role"), value: roleLabel(profile.orgRole) }] : []),
                // The editable layout shows the number in its own panel.
                ...(!canEdit && profile.phone ? [{ label: t("phone"), value: profile.phone }] : []),
                { label: t("email"), value: profile.email || "—" },
                ...(profile.createdAt ? [{ label: t("createdAt"), value: formatDate(profile.createdAt) }] : []),
              ]}
            />
            {note ? <p className="border-t pt-4 text-[13px] text-muted-foreground">{note}</p> : null}
          </PanelBody>
        </Panel>
      }
    >
      {canEdit ? (
        <>
          <NamePanel profile={profile} />
          <Panel>
            <PanelHeader title={t("signIn")} description={t("signInHint")} />
            <PanelBody className="flex-row flex-wrap items-center justify-between">
              <div>
                <p className="text-[13px] text-muted-foreground">{t("phone")}</p>
                <p className="font-medium tabular-nums">{profile.phone ?? t("noPhone")}</p>
              </div>
              <ChangePhoneButton />
            </PanelBody>
          </Panel>
        </>
      ) : (
        <Callout tone="info">{t("readOnly")}</Callout>
      )}
      {profile.accountType === "PERSONAL" ? <JoinCompanyPanel /> : null}
    </PageColumns>
  );
}

/** `/account/profile`: name and sign-in number of whoever is signed in (SYS-4.1-07). */
export function ProfilePage() {
  const tPages = useTranslations("pages");
  const { user } = useCurrentUser();
  const query = useProfileQuery();
  return (
    <>
      <PageHeader title={tPages("accountProfile.title")} description={tPages("accountProfile.description")} />
      {user && isMissingEndpoint(query.error) ? (
        <ProfileBody profile={fromSession(user)} canEdit={false} />
      ) : (
        <QueryState query={query} rows={4}>
          {(profile) => <ProfileBody profile={profile} canEdit />}
        </QueryState>
      )}
    </>
  );
}
