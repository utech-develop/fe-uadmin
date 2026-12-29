"use client";

import { LockIcon, LockOpenIcon, SendIcon, ShieldCheckIcon, UserRoundIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import type { AdminAccount } from "@/shared/api/contract";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { ReasonDialog } from "@/shared/ui/form/reason-dialog";

import { useResendInvitation, useSetAccountStatus, useSetAccountType } from "../api/queries";
import { NotifyDialog } from "./notify-dialog";

/** Buttons on somebody else's account. Members of an organisation keep their type: the owner manages their role. */
export function AccountActions({ account }: { account: AdminAccount }) {
  const t = useTranslations("system.account");
  const setStatus = useSetAccountStatus(account.id);
  const setType = useSetAccountType(account.id);
  const resend = useResendInvitation(account.id);
  const [isLocking, setIsLocking] = useState(false);
  const name = account.fullName;
  return (
    <>
      <NotifyDialog name={name} target={{ userId: account.id, companyId: account.companyId, category: "SYSTEM" }} />
      {account.status === "INVITED" ? (
        <Button
          variant="outline"
          disabled={resend.isPending}
          onClick={() => void resend.run(undefined, t("resent", { name })).catch(() => undefined)}
        >
          <SendIcon aria-hidden="true" />
          {t("resend")}
        </Button>
      ) : null}
      {account.accountType === "PERSONAL" && account.status === "ACTIVE" ? (
        <ConfirmDialog
          trigger={
            <Button variant="outline">
              <ShieldCheckIcon aria-hidden="true" />
              {t("grantAdmin")}
            </Button>
          }
          title={t("grantAdminTitle", { name })}
          description={t("grantAdminHint")}
          confirmLabel={t("grantAdmin")}
          onConfirm={() => setType.run("ADMIN", t("grantedAdmin", { name }))}
        />
      ) : null}
      {account.accountType === "ADMIN" ? (
        <ConfirmDialog
          trigger={
            <Button variant="outline">
              <UserRoundIcon aria-hidden="true" />
              {t("revokeAdmin")}
            </Button>
          }
          title={t("revokeAdminTitle", { name })}
          description={t("revokeAdminHint")}
          confirmLabel={t("revokeAdmin")}
          onConfirm={() => setType.run("PERSONAL", t("revokedAdmin", { name }))}
        />
      ) : null}
      {account.status === "LOCKED" ? (
        <ConfirmDialog
          trigger={
            <Button>
              <LockOpenIcon aria-hidden="true" />
              {t("unlock")}
            </Button>
          }
          title={t("unlockTitle", { name })}
          description={t("unlockHint")}
          confirmLabel={t("unlock")}
          onConfirm={() => setStatus.run({ status: "ACTIVE" }, t("unlocked", { name }))}
        />
      ) : (
        <ReasonDialog
          open={isLocking}
          onOpenChange={setIsLocking}
          trigger={
            <Button variant="destructive">
              <LockIcon aria-hidden="true" />
              {t("lock")}
            </Button>
          }
          title={t("lockTitle", { name })}
          description={t("lockHint")}
          label={t("lockReason")}
          submitLabel={t("lock")}
          isPending={setStatus.isPending}
          onSubmit={(reason) => setStatus.run({ status: "LOCKED", reason }, t("locked", { name }))}
        />
      )}
    </>
  );
}
