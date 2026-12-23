"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, FileTextIcon, PencilIcon, SendIcon, UploadIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useMemo, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch, type FieldValues, type Resolver } from "react-hook-form";
import { toast } from "sonner";

import type { Company, VerificationDraft } from "@/shared/api/contract";
import type { OrgType } from "@/shared/api/enums";
import { useCurrentUser } from "@/shared/auth/use-permission";
import { useCompanyQuery } from "@/shared/data/company";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { ActionBar } from "@/shared/ui/action-bar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { Checkbox } from "@/shared/ui/checkbox";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { DescriptionList } from "@/shared/ui/description-list";
import { FieldError } from "@/shared/ui/field";
import { LoadingState } from "@/shared/ui/feedback/states";
import { CheckboxField, SelectField, TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody } from "@/shared/ui/panel";
import { cn } from "@/shared/utils/cn";
import { formatTime } from "@/shared/utils/format";

import { useSaveVerification, useSubmitVerification, useVerificationFile, useVerificationQuery } from "../api/queries";
import {
  BANKS,
  COMPANY_SIZES,
  createStepSchemas,
  digitsOf,
  firstTodo,
  isVerifyStep,
  MAX_FILE_MB,
  PROVINCES,
  requiredFiles,
  stepDefaults,
  stepDone,
  VERIFY_FILES,
  VERIFY_STEPS,
  type FormStep,
  type StepValues,
  type VerifyFile,
  type VerifyStep,
} from "../types/verification";

const ACCEPT = ".pdf,.jpg,.jpeg,.png";

const fileSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1048576).toFixed(1).replace(".", ",")} MB`;

function Section({ title, hint, children }: { title: ReactNode; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t pt-5 first:border-t-0 first:pt-0">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {hint ? <p className="mt-0.5 text-[13px] text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </section>
  );
}

const Grid = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-4 sm:grid-cols-2 [&>*]:min-w-0">{children}</div>
);

type StepProps = { draft: VerificationDraft; company: Company; step: VerifyStep };

/** Buttons under every step: back or later, save the draft, then continue or send. */
function StepActions({
  step,
  errors,
  pending,
  onBack,
  onDraft,
  submitLabel,
  form,
}: {
  step: VerifyStep;
  errors: number;
  pending: boolean;
  onBack: () => void;
  onDraft?: () => void;
  submitLabel?: string;
  form: string;
}) {
  const t = useTranslations("verification");
  return (
    <ActionBar
      info={
        errors ? (
          <span role="alert" className="font-medium text-destructive">
            {t("errorCount", { count: errors })}
          </span>
        ) : (
          <span className="text-muted-foreground">{step === "submit" ? t("checkBeforeSend") : t("savedOnNext")}</span>
        )
      }
    >
      <Button variant="outline" onClick={onBack} disabled={pending}>
        {step === "legal" ? t("later") : t("back")}
      </Button>
      {onDraft ? (
        <Button variant="ghost" onClick={onDraft} disabled={pending}>
          {t("saveDraft")}
        </Button>
      ) : null}
      <Button type="submit" form={form} disabled={pending}>
        {step === "submit" ? <SendIcon aria-hidden="true" /> : null}
        {submitLabel ?? t("saveAndNext")}
      </Button>
    </ActionBar>
  );
}

function useStepNavigation(step: VerifyStep) {
  const router = useRouter();
  const t = useTranslations("verification");
  const index = VERIFY_STEPS.indexOf(step);
  return {
    next: () => router.push(`/verification/${VERIFY_STEPS[index + 1]}`),
    back: () => {
      if (index === 0) {
        toast.success(t("draftLater"));
        router.push("/");
      } else router.push(`/verification/${VERIFY_STEPS[index - 1]}`);
    },
  };
}

/** Legal, contact and about: plain forms saved into the draft. */
function FormStepView({ draft, step, email }: { draft: VerificationDraft; step: FormStep; email: string }) {
  const t = useTranslations("verification");
  const tv = useTranslations("validation");
  const tForm = useTranslations("form");
  const formId = useId();
  const save = useSaveVerification();
  const navigate = useStepNavigation(step);
  const schemas = useMemo(
    () => createStepSchemas(tv, (key) => t(`errors.${key}` as "errors.taxRequired"), new Date().getFullYear()),
    [t, tv],
  );
  const form = useForm<FieldValues>({
    resolver: zodResolver(schemas[step]) as unknown as Resolver<FieldValues>,
    defaultValues: stepDefaults(step, draft, email),
  });
  const { isDirty, errors } = form.formState;
  useUnsavedChanges(isDirty, tForm("unsavedConfirm"));
  const keep = async () => {
    const values = form.getValues();
    await save.mutate({ values });
    form.reset(values);
  };
  const onSubmit = useFormSubmit(form, async (values) => {
    await save.mutate({ values, step });
    form.reset(values);
    navigate.next();
  });
  const control = form.control;
  const invoiceSame = useWatch({ control, name: "invoiceSame" }) as boolean | undefined;
  const legalName = useWatch({ control, name: "legalName" }) as string | undefined;

  return (
    <>
      <Panel>
        <PanelBody>
          <form id={formId} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
            {step === "legal" ? (
              <>
                <Section title={t("sectionCompany")}>
                  <Grid>
                    <TextField
                      control={control}
                      name="taxCode"
                      label={t("taxCode")}
                      inputMode="numeric"
                      placeholder={t("taxCodePlaceholder")}
                      required
                    />
                    <TextField
                      control={control}
                      name="foundedYear"
                      label={t("foundedYear")}
                      inputMode="numeric"
                      maxLength={4}
                      placeholder={t("yearPlaceholder")}
                      description={t("optional")}
                    />
                  </Grid>
                  <TextField
                    control={control}
                    name="legalName"
                    label={t("legalName")}
                    placeholder={t("legalNamePlaceholder")}
                    required
                  />
                  <Grid>
                    <TextField
                      control={control}
                      name="shortName"
                      label={t("shortName")}
                      placeholder={t("shortNamePlaceholder")}
                      description={t("optional")}
                    />
                    <Controller
                      control={control}
                      name="size"
                      render={({ field }) => (
                        <div className="flex flex-col gap-2">
                          <span className="text-sm font-medium">
                            {t("size")} <span className="font-normal text-muted-foreground">{t("optional")}</span>
                          </span>
                          <ChipGroup label={t("size")}>
                            {COMPANY_SIZES.map((size) => (
                              <Chip
                                key={size}
                                selected={field.value === size}
                                onClick={() => field.onChange(field.value === size ? "" : size)}
                              >
                                {t(`sizes.${size}`)}
                              </Chip>
                            ))}
                          </ChipGroup>
                        </div>
                      )}
                    />
                  </Grid>
                </Section>
                <Section title={t("sectionAddress")} hint={t("addressHint")}>
                  <TextField
                    control={control}
                    name="street"
                    label={t("street")}
                    autoComplete="address-line1"
                    placeholder={t("streetPlaceholder")}
                    required
                  />
                  <Grid>
                    <TextField
                      control={control}
                      name="ward"
                      label={t("ward")}
                      placeholder={t("wardPlaceholder")}
                      required
                    />
                    <SelectField
                      control={control}
                      name="province"
                      label={t("province")}
                      placeholder={t("choose")}
                      options={PROVINCES.map((value) => ({ value, label: value }))}
                      required
                    />
                  </Grid>
                </Section>
              </>
            ) : step === "contact" ? (
              <>
                <Section title={t("sectionRep")}>
                  <TextField control={control} name="repName" label={t("repName")} autoComplete="off" required />
                  <Grid>
                    <TextField
                      control={control}
                      name="repTitle"
                      label={t("repTitle")}
                      placeholder={t("repTitlePlaceholder")}
                      required
                    />
                    <TextField
                      control={control}
                      name="repPhone"
                      label={t("repPhone")}
                      type="tel"
                      placeholder="0912345678"
                      required
                    />
                  </Grid>
                </Section>
                <Section title={t("sectionContact")}>
                  <Grid>
                    <TextField
                      control={control}
                      name="phone"
                      label={t("companyPhone")}
                      type="tel"
                      placeholder="02439998888"
                      required
                    />
                    <TextField
                      control={control}
                      name="email"
                      label={t("companyEmail")}
                      type="email"
                      placeholder="lienhe@congty.vn"
                      required
                    />
                    <TextField
                      control={control}
                      name="hotline"
                      label={t("hotline")}
                      type="tel"
                      placeholder="19006868"
                      description={t("optional")}
                    />
                    <TextField
                      control={control}
                      name="website"
                      label={t("website")}
                      placeholder="congty.vn"
                      description={t("optional")}
                    />
                    <TextField
                      control={control}
                      name="facebook"
                      label={t("facebook")}
                      placeholder="facebook.com/congty"
                      description={t("optional")}
                    />
                    <TextField control={control} name="zalo" label={t("zalo")} description={t("optional")} />
                  </Grid>
                  <TextField
                    control={control}
                    name="hours"
                    label={t("hours")}
                    placeholder={t("hoursPlaceholder")}
                    description={t("optional")}
                  />
                </Section>
              </>
            ) : (
              <>
                <Section title={t("sectionAbout")}>
                  <ul>
                    <DocumentRow kind="LOGO" draft={draft} required={false} />
                  </ul>
                  <TextareaField
                    control={control}
                    name="intro"
                    label={t("intro")}
                    placeholder={t("introPlaceholder")}
                    description={t("introHint")}
                    rows={3}
                    maxLength={500}
                  />
                  <TextField
                    control={control}
                    name="strengths"
                    label={t("strengths")}
                    placeholder={t("strengthsPlaceholder")}
                    description={t("optional")}
                  />
                </Section>
                <Section title={t("sectionBank")} hint={t("bankHint")}>
                  <Grid>
                    <SelectField
                      control={control}
                      name="bank"
                      label={t("bank")}
                      placeholder={t("choose")}
                      options={[
                        ...BANKS.map((value) => ({ value, label: value })),
                        { value: "OTHER", label: t("otherBank") },
                      ]}
                    />
                    <TextField control={control} name="accountNo" label={t("accountNo")} inputMode="numeric" />
                  </Grid>
                  <TextField
                    control={control}
                    name="accountName"
                    label={t("accountName")}
                    placeholder={t("accountNamePlaceholder")}
                    className="[&_input]:uppercase"
                  />
                </Section>
                <Section title={t("sectionInvoice")} hint={t("invoiceHint")}>
                  <CheckboxField
                    control={control}
                    name="invoiceSame"
                    label={t("invoiceSame")}
                    description={`${legalName || draft.values.legalName || t("legalNameFallback")} · ${t("taxShort")} ${digitsOf(String(draft.values.taxCode ?? "")) || "—"}`}
                  />
                  {invoiceSame === false ? (
                    <>
                      <TextField control={control} name="invoiceName" label={t("invoiceName")} required />
                      <Grid>
                        <TextField
                          control={control}
                          name="invoiceTax"
                          label={t("taxCode")}
                          inputMode="numeric"
                          required
                        />
                        <TextField
                          control={control}
                          name="invoiceAddress"
                          label={t("invoiceAddress")}
                          description={t("optional")}
                        />
                      </Grid>
                    </>
                  ) : null}
                  <TextField
                    control={control}
                    name="invoiceEmail"
                    label={t("invoiceEmail")}
                    type="email"
                    placeholder="ketoan@congty.vn"
                    description={t("optional")}
                  />
                </Section>
              </>
            )}
          </form>
        </PanelBody>
      </Panel>
      <StepActions
        step={step}
        form={formId}
        errors={Object.keys(errors).length}
        pending={save.isPending}
        onBack={async () => {
          await keep();
          navigate.back();
        }}
        onDraft={async () => {
          await keep();
          toast.success(t("draftSaved"));
        }}
      />
    </>
  );
}

function DocumentRow({
  kind,
  draft,
  required,
  error,
}: {
  kind: VerifyFile | "LOGO";
  draft: VerificationDraft;
  required: boolean;
  error?: string;
}) {
  const t = useTranslations("verification");
  const tKind = useTranslations("enums.documentKind");
  const upload = useVerificationFile();
  const inputId = useId();
  const [tooBig, setTooBig] = useState(false);
  const file = draft.files[kind];
  const [invalid, setInvalid] = useState(false);
  const label = kind === "LOGO" ? t("logo") : kind === "OWNER_ID" ? t("ownerId") : tKind(kind);
  const choose = async (picked: File | undefined) => {
    if (!picked) return;
    setInvalid(false);
    setTooBig(picked.size > MAX_FILE_MB * 1024 * 1024);
    if (picked.size > MAX_FILE_MB * 1024 * 1024) return;
    if (kind === "LOGO") {
      const image = await createImageBitmap(picked).catch(() => null);
      const ok =
        image &&
        image.width === image.height &&
        image.width >= 256 &&
        ["image/png", "image/jpeg"].includes(picked.type);
      image?.close();
      if (!ok) {
        setInvalid(true);
        return;
      }
    }
    await upload.run({ kind, file: picked }, t("uploaded", { name: picked.name }));
  };
  const message = invalid ? t("fileHint.LOGO") : tooBig ? t("fileTooBig", { max: MAX_FILE_MB }) : error;
  return (
    <li className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 py-3.5">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-9 items-center justify-center rounded-md [&>svg]:size-4",
          file ? "bg-accent text-accent-foreground" : "bg-muted text-foreground-soft",
        )}
      >
        {file ? <CheckIcon /> : <FileTextIcon />}
      </span>
      <span className="min-w-56 flex-1">
        <span className="flex flex-wrap items-center gap-2 font-medium">
          {label}
          <Badge variant={required ? "warning" : "neutral"}>{required ? t("required") : t("optionalBadge")}</Badge>
        </span>
        <span className="block text-[13px] text-muted-foreground">
          {file ? `${file.fileName} · ${fileSize(file.size)}` : t(`fileHint.${kind}`)}
        </span>
        {message ? <FieldError errors={[{ message }]} /> : null}
      </span>
      <span className="flex gap-2">
        {file ? (
          <Button
            variant="ghost"
            size="sm"
            disabled={upload.isPending}
            onClick={() => upload.run({ kind, file: null })}
          >
            {t("remove")}
          </Button>
        ) : null}
        <Button asChild variant={file ? "outline" : "default"} size="sm" disabled={upload.isPending}>
          <label htmlFor={inputId} className="cursor-pointer">
            <UploadIcon aria-hidden="true" />
            {file ? t("replace") : t("upload")}
          </label>
        </Button>
        <input
          id={inputId}
          type="file"
          accept={kind === "LOGO" ? "image/png,image/jpeg" : ACCEPT}
          className="sr-only"
          aria-label={t("uploadLabel", { name: label })}
          onChange={(event) => {
            void choose(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </span>
    </li>
  );
}

function DocumentsStep({ draft }: StepProps) {
  const t = useTranslations("verification");
  const formId = useId();
  const save = useSaveVerification();
  const navigate = useStepNavigation("documents");
  const [checked, setChecked] = useState(false);
  const needed = requiredFiles(draft.types);
  const missing = needed.filter((kind) => !draft.files[kind]);
  const errorOf = (kind: VerifyFile) =>
    checked && missing.includes(kind)
      ? kind === "TRAVEL_LICENSE"
        ? t("errors.travelLicense")
        : t("errors.businessReg")
      : undefined;
  return (
    <>
      <Panel>
        <PanelBody>
          <form
            id={formId}
            noValidate
            onSubmit={async (event) => {
              event.preventDefault();
              setChecked(true);
              if (missing.length) return;
              await save.run({ step: "documents" });
              navigate.next();
            }}
          >
            <p className="text-foreground-soft">{t("filesIntro", { max: MAX_FILE_MB })}</p>
            <ul className="divide-y">
              {VERIFY_FILES.map((kind) => (
                <DocumentRow
                  key={kind}
                  kind={kind}
                  draft={draft}
                  required={needed.includes(kind)}
                  error={errorOf(kind)}
                />
              ))}
            </ul>
          </form>
        </PanelBody>
      </Panel>
      <StepActions
        step="documents"
        form={formId}
        errors={checked ? missing.length : 0}
        pending={save.isPending}
        onBack={navigate.back}
      />
    </>
  );
}

/** Everything filled in, with a link back to each part, then the confirmation and send. */
function SubmitStep({ draft, company }: StepProps) {
  const t = useTranslations("verification");
  const tType = useTranslations("enums.orgType");
  const tKind = useTranslations("enums.documentKind");
  const router = useRouter();
  const formId = useId();
  const submit = useSubmitVerification();
  const navigate = useStepNavigation("submit");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState(false);
  const pending = company.verifyStatus === "PENDING";
  const v = (key: string) => {
    const value = draft.values[key];
    return typeof value === "string" && value.trim() ? value : null;
  };
  const show = (value: ReactNode) => value || <span className="text-muted-foreground">—</span>;
  const join = (...values: (string | null)[]) => values.filter(Boolean).join(" · ") || null;
  const sections: { step: VerifyStep; items: { label: string; value: ReactNode }[] }[] = [
    {
      step: "legal",
      items: [
        { label: t("companyName"), value: company.name },
        { label: t("types"), value: draft.types.map((type) => tType(type as OrgType)).join(", ") },
        { label: t("taxCode"), value: show(v("taxCode") && digitsOf(v("taxCode") ?? "")) },
        { label: t("legalName"), value: show(v("legalName")) },
        { label: t("shortName"), value: show(v("shortName")) },
        { label: t("foundedYear"), value: show(v("foundedYear")) },
        { label: t("size"), value: show(v("size") && t(`sizes.${v("size")}` as "sizes.S")) },
        { label: t("address"), value: show([v("street"), v("ward"), v("province")].filter(Boolean).join(", ")) },
      ],
    },
    {
      step: "contact",
      items: [
        { label: t("repName"), value: show(join(v("repName"), v("repTitle"))) },
        { label: t("repPhone"), value: show(v("repPhone")) },
        { label: t("companyPhone"), value: show(v("phone")) },
        { label: t("companyEmail"), value: show(v("email")) },
        { label: t("hotline"), value: show(v("hotline")) },
        { label: t("website"), value: show(v("website")) },
        { label: t("social"), value: show(join(v("facebook"), v("zalo"))) },
        { label: t("hours"), value: show(v("hours")) },
      ],
    },
    {
      step: "about",
      items: [
        { label: t("intro"), value: show(v("intro")) },
        { label: t("strengths"), value: show(v("strengths")) },
        {
          label: t("bankAccount"),
          value: show(
            v("bank") && join(v("bank"), digitsOf(v("accountNo") ?? ""), (v("accountName") ?? "").toUpperCase()),
          ),
        },
        {
          label: t("invoice"),
          value:
            draft.values.invoiceSame === false
              ? show(join(v("invoiceName"), digitsOf(v("invoiceTax") ?? "")))
              : t("invoiceSame"),
        },
        { label: t("invoiceEmail"), value: show(v("invoiceEmail")) },
      ],
    },
    {
      step: "documents",
      items: VERIFY_FILES.map((kind) => ({
        label: kind === "OWNER_ID" ? t("ownerId") : tKind(kind),
        value: show(draft.files[kind]?.fileName ?? null),
      })),
    },
  ];
  return (
    <>
      {pending ? (
        <Callout tone="warning" title={t("sentLocked")}>
          {t("sentLockedHint")}
        </Callout>
      ) : null}
      <Panel>
        <PanelBody>
          <form
            id={formId}
            noValidate
            className="flex flex-col gap-5"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!confirmed) {
                setError(true);
                return;
              }
              const missing = VERIFY_STEPS.find((step) => step !== "submit" && !stepDone(draft, step));
              if (missing) {
                toast.error(t("partMissing", { part: t(`step.${missing}`) }));
                router.push(`/verification/${missing}`);
                return;
              }
              await submit.run(undefined, t("sent"));
              router.push("/");
            }}
          >
            {sections.map((section) => (
              <Section
                key={section.step}
                title={
                  <span className="flex items-center justify-between gap-3">
                    {t(`step.${section.step}`)}
                    {pending ? null : (
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/verification/${section.step}`}>
                          <PencilIcon aria-hidden="true" />
                          {t("edit")}
                        </Link>
                      </Button>
                    )}
                  </span>
                }
              >
                <DescriptionList items={section.items} className="shell:grid-cols-[180px_minmax(0,1fr)]" />
              </Section>
            ))}
            {pending ? null : (
              <div className="flex flex-col gap-1 border-t pt-4">
                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id={`${formId}-confirm`}
                    checked={confirmed}
                    aria-invalid={error && !confirmed}
                    onCheckedChange={(value) => {
                      setConfirmed(value === true);
                      setError(false);
                    }}
                    className="mt-px"
                  />
                  <label htmlFor={`${formId}-confirm`} className="cursor-pointer">
                    {t("confirm")}
                    <span className="block text-[13px] text-muted-foreground">{t("confirmHint")}</span>
                  </label>
                </div>
                {error ? <FieldError errors={[{ message: t("errors.confirm") }]} /> : null}
              </div>
            )}
          </form>
        </PanelBody>
      </Panel>
      {pending ? null : (
        <StepActions
          step="submit"
          form={formId}
          errors={error ? 1 : 0}
          pending={submit.isPending}
          onBack={navigate.back}
          submitLabel={t("send")}
        />
      )}
    </>
  );
}

/** Multi-step verification of the caller's company (proposed API, mock only for now). */
export function VerificationPage({ step: requested }: { step?: string }) {
  const t = useTranslations("verification");
  const { user } = useCurrentUser();
  const company = useCompanyQuery();
  const draft = useVerificationQuery(user?.accountType === "org");
  if (company.isPending || draft.isPending) return <LoadingState label={t("loading")} />;
  if (company.error || draft.error || !draft.data) {
    return (
      <>
        <PageHeader
          title={t("pageTitleShort")}
          breadcrumb={[{ label: t("overview"), href: "/" }, { label: t("pageTitleShort") }]}
        />
        <Callout tone="info">{t("unavailable")}</Callout>
      </>
    );
  }
  const data = draft.data;
  const isPending = company.data.verifyStatus === "PENDING";
  const verified = !["UNVERIFIED", "PENDING", "REJECTED", null].includes(company.data.verifyStatus);
  const step: VerifyStep = isPending ? "submit" : isVerifyStep(requested) ? requested : firstTodo(data);
  const index = VERIFY_STEPS.indexOf(step);
  const saved = data.savedAt && !isPending ? t("savedAt", { time: formatTime(data.savedAt) }) : "";
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: t("overview"), href: "/" }, { label: t("pageTitleShort") }]}
        title={t("pageTitle", { name: company.data.name })}
        description={`${t("stepOf", { index: index + 1, total: VERIFY_STEPS.length })} · ${t(`step.${step}`)}${saved ? ` · ${saved}` : ""}`}
      />
      {verified ? (
        <Callout tone="tint" title={t("alreadyVerified")}>
          <Link href="/organization/profile" className="font-medium text-primary underline-offset-2 hover:underline">
            {t("toProfile")}
          </Link>
        </Callout>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <Panel className="lg:sticky lg:top-20">
            <nav aria-label={t("stepsLabel")} className="flex gap-1 overflow-x-auto p-2 lg:flex-col">
              {VERIFY_STEPS.map((item, number) => {
                const done = stepDone(data, item);
                const current = item === step;
                return (
                  <Link
                    key={item}
                    href={`/verification/${item}`}
                    aria-current={current ? "step" : undefined}
                    aria-disabled={isPending && item !== "submit" ? true : undefined}
                    className={cn(
                      "grid min-h-11 grid-cols-[28px_auto] items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm font-medium whitespace-nowrap text-foreground-soft hover:bg-muted hover:text-foreground lg:grid-cols-[28px_minmax(0,1fr)] lg:whitespace-normal",
                      current && "bg-muted font-semibold text-foreground",
                      isPending && item !== "submit" && "pointer-events-none opacity-60",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-7 items-center justify-center rounded-full border text-[13px] font-semibold",
                        done
                          ? "border-primary bg-primary text-primary-foreground"
                          : current
                            ? "border-primary text-primary"
                            : "border-input bg-card",
                      )}
                    >
                      {done ? <CheckIcon className="size-3.5" strokeWidth={3} /> : number + 1}
                    </span>
                    <span>
                      {t(`step.${item}`)}
                      {done ? <span className="sr-only"> ({t("stepDone")})</span> : null}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </Panel>
          <div className="flex min-w-0 flex-col gap-4">
            {step === "documents" ? (
              <DocumentsStep draft={data} company={company.data} step={step} />
            ) : step === "submit" ? (
              <SubmitStep draft={data} company={company.data} step={step} />
            ) : (
              <FormStepView key={step} draft={data} step={step} email={user?.email ?? ""} />
            )}
          </div>
        </div>
      )}
    </>
  );
}

export type { StepValues };
