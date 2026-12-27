"use client";

import { CalendarPlusIcon, CheckIcon, FlagIcon, ScanLineIcon, ShieldCheckIcon, UsersRoundIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { Company } from "@/shared/api/contract";
import { useCurrentUser, usePermission } from "@/shared/auth/use-permission";
import { useCompanyQuery, type VerificationDraft } from "@/shared/data/company";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { LoadingState } from "@/shared/ui/feedback/states";
import { Panel } from "@/shared/ui/panel";
import { StatusBadge } from "@/shared/ui/status-badge";
import { cn } from "@/shared/utils/cn";
import { formatDateTime } from "@/shared/utils/format";

import { useSaveVerification, useStartTrial, useVerificationQuery } from "../api/queries";
import {
  firstTodo,
  isTravelCompany,
  needsVerification,
  requiredFiles,
  stepDone,
  TRIAL_LIMITS,
  VERIFY_STEPS,
} from "../types/verification";

function StepNumber({ state, children }: { state: "done" | "current" | "todo"; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full border text-[13px] font-semibold",
        state === "done" && "border-primary bg-primary text-primary-foreground",
        state === "current" && "border-primary text-primary shadow-[inset_0_0_0_1px_var(--primary)]",
        state === "todo" && "border-input bg-card text-foreground-soft",
      )}
    >
      {state === "done" ? <CheckIcon className="size-3.5" strokeWidth={3} /> : children}
    </span>
  );
}

function Unlocks({ travel }: { travel: boolean }) {
  const t = useTranslations("verification");
  const items = [
    { icon: <CalendarPlusIcon />, text: t("unlockEvents") },
    { icon: <ScanLineIcon />, text: t("unlockCheckIn") },
    { icon: <UsersRoundIcon />, text: t("unlockStaff") },
    { icon: <FlagIcon />, text: travel ? t("unlockPortal") : t("unlockProfile") },
  ];
  return (
    <div className="flex flex-col gap-3 border-t bg-muted px-6 py-6 lg:border-t-0 lg:border-l">
      <p className="font-semibold">{t("unlockTitle")}</p>
      <ul className="flex flex-col gap-2.5 text-sm">
        {items.map((item) => (
          <li
            key={item.text}
            className="flex items-start gap-2.5 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-foreground-soft"
          >
            {item.icon}
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Start of a company that is not verified yet: what is left, and what verification unlocks. */
function VerifyHome({ company, draft }: { company: Company; draft: VerificationDraft }) {
  const t = useTranslations("verification");
  const { user } = useCurrentUser();
  const save = useSaveVerification();
  const startTrial = useStartTrial();
  const travel = isTravelCompany(company.companyType);
  const doneCount = VERIFY_STEPS.filter((step) => stepDone(draft, step)).length;
  const next = firstTodo(draft);
  const firstName = user?.name.split(" ").at(-1) ?? "";
  const skip = () => void save.run({ skipped: true }, t("skipped")).catch(() => undefined);

  if (company.verifyStatus === "PENDING") {
    const steps = [
      { title: t("sentTitle"), detail: draft.submittedAt ? formatDateTime(draft.submittedAt) : "" },
      { title: t("reviewTitle"), detail: t("reviewDetail") },
      { title: t("activeTitle"), detail: t("activeDetail") },
    ];
    return (
      <>
        <Header name={firstName} company={company} />
        <Panel className="grid overflow-hidden lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-3.5 px-6 py-6">
            <h2 className="text-xl font-semibold">{t("pendingTitle", { name: company.name })}</h2>
            <p className="text-foreground-soft">{t("pendingHint", { email: user?.email ?? "" })}</p>
            <ol aria-label={t("pendingSteps")} className="flex flex-col">
              {steps.map((step, index) => (
                <li key={step.title} className="relative grid grid-cols-[28px_1fr] gap-3 pb-4 last:pb-0">
                  {index < steps.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-8 bottom-0 left-3.25 w-0.5",
                        index === 0 ? "bg-primary" : "bg-border",
                      )}
                    />
                  ) : null}
                  <StepNumber state={index === 0 ? "done" : index === 1 ? "current" : "todo"}>{index + 1}</StepNumber>
                  <span>
                    <span className="block font-semibold">{step.title}</span>
                    <span className="text-[13px] text-muted-foreground tabular-nums">{step.detail}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-2.5">
              <Button onClick={startTrial}>{t("tryWhileWaiting")}</Button>
              <Button asChild variant="outline">
                <Link href="/verification/submit">{t("viewSent")}</Link>
              </Button>
            </div>
          </div>
          <Unlocks travel={travel} />
        </Panel>
      </>
    );
  }

  const rejected = company.verifyStatus === "REJECTED";
  return (
    <>
      <Header name={firstName} company={company} />
      {rejected ? (
        <Callout role="alert" tone="destructive" title={t("rejectedTitle")}>
          {company.verifyNote ?? t("rejectedHint")}
        </Callout>
      ) : null}
      <Panel className="grid overflow-hidden lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-3.5 px-6 py-6">
          <h2 className="text-xl font-semibold">{rejected ? t("fixTitle") : t("startTitle")}</h2>
          <p className="text-foreground-soft">{t("startHint")}</p>
          <ol aria-label={t("stepsLabel")} className="flex flex-col divide-y">
            {VERIFY_STEPS.map((step, index) => {
              const done = stepDone(draft, step);
              const current = step === next;
              return (
                <li key={step} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                  <StepNumber state={done ? "done" : current ? "current" : "todo"}>{index + 1}</StepNumber>
                  <span className={current ? "font-semibold" : "font-medium"}>{t(`step.${step}`)}</span>
                  <span className="text-[13px] text-muted-foreground">
                    {done
                      ? t("stepDone")
                      : step === "documents"
                        ? t("filesNeeded", { count: requiredFiles(company.companyType).length })
                        : ""}
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href={`/verification/${next}`}>{doneCount ? t("continue") : t("start")}</Link>
            </Button>
            <Button variant="ghost" size="lg" onClick={skip} disabled={save.isPending}>
              {t("skip")}
            </Button>
            <span className="text-[13px] text-muted-foreground tabular-nums">
              {t("doneCount", { done: doneCount })}
            </span>
          </div>
          <p className="text-[13px] text-muted-foreground">{t("trialHint", TRIAL_LIMITS)}</p>
        </div>
        <Unlocks travel={travel} />
      </Panel>
    </>
  );
}

function Header({ name, company }: { name: string; company: Company }) {
  const t = useTranslations("verification");
  return (
    <div>
      <h1 className="text-[26px] leading-tight font-semibold">{t("hello", { name })}</h1>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-foreground-soft">
        {company.name}
        <StatusBadge name="verifyStatus" value={company.verifyStatus ?? "UNVERIFIED"} />
      </p>
    </div>
  );
}

/** Shown above the overview while an unverified company tries the app. */
function TrialBanner({ company, draft }: { company: Company; draft: VerificationDraft }) {
  const t = useTranslations("verification");
  const status = company.verifyStatus;
  const action =
    status === "PENDING"
      ? t("viewSent")
      : status === "REJECTED"
        ? t("fixAndResend")
        : draft.done.length
          ? t("continue")
          : t("verifyNow");
  return (
    <Callout
      tone="warning"
      role="status"
      title={status === "PENDING" ? t("bannerPending") : status === "REJECTED" ? t("bannerRejected") : t("bannerTrial")}
      action={
        <Button asChild size="sm">
          <Link href={status === "PENDING" ? "/verification/submit" : `/verification/${firstTodo(draft)}`}>
            <ShieldCheckIcon aria-hidden="true" />
            {action}
          </Link>
        </Button>
      }
    >
      {status === "REJECTED" ? (company.verifyNote ?? t("rejectedHint")) : t("trialLimits", TRIAL_LIMITS)}
    </Callout>
  );
}

/**
 * Overview of an organisation account: an unverified company sees what is left
 * to do instead, unless it chose to try the app first.
 */
export function VerificationGate({ children }: { children: ReactNode }) {
  const t = useTranslations("verification");
  const { user } = useCurrentUser();
  const canRead = usePermission("organization:read");
  const isOrg = user?.accountType === "org" && canRead;
  const company = useCompanyQuery();
  const draft = useVerificationQuery(isOrg && needsVerification(company.data?.verifyStatus) && Boolean(company.data));
  if (!isOrg || company.error) return children;
  if (company.isPending) return <LoadingState label={t("loading")} />;
  if (!needsVerification(company.data.verifyStatus)) return children;
  if (draft.isPending) return <LoadingState label={t("loading")} />;
  // Without the verification API there is nothing to fill in here; the profile page still shows the status.
  if (!draft.data) return children;
  if (!draft.data.skipped) return <VerifyHome company={company.data} draft={draft.data} />;
  return (
    <>
      <TrialBanner company={company.data} draft={draft.data} />
      {children}
    </>
  );
}
