"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { SendIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { Quotation, QuoteRequest } from "@/shared/api/contract";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { NumberField, TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { OptionCards } from "@/shared/ui/option-card";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { addDays, formatCurrency, todayIso } from "@/shared/utils/format";

import { useSendQuote } from "../api/queries";
import { createQuoteSchema, depositOf, inputTotal, type QuoteInput } from "../types/sales";

/** Price for a private group: per guest or one total, the agreed date, deposit and how long it holds. */
export function QuoteComposer({
  quote,
  previous,
  onDone,
}: {
  quote: QuoteRequest;
  /** Latest version sent, to start the next one from. */
  previous?: Quotation;
  onDone?: () => void;
}) {
  const t = useTranslations("quotes");
  const tv = useTranslations("validation");
  const tForm = useTranslations("form");
  const locale = useLocale();
  const today = todayIso();
  const send = useSendQuote(quote);
  const schema = useMemo(() => createQuoteSchema(tv, today, quote.children > 0), [tv, today, quote.children]);
  const departDate = previous?.departDate ?? (quote.desiredDate >= today ? quote.desiredDate : "");
  const defaults: QuoteInput = {
    priceMode: previous?.priceMode === "TOTAL" ? "TOTAL" : "PER_PAX",
    adultPrice: previous?.adultPrice ?? undefined,
    childPrice: previous?.childPrice ?? undefined,
    totalAmount: previous?.priceMode === "TOTAL" ? previous.totalAmount : undefined,
    departDate,
    validUntil: [addDays(today, 3), departDate].filter(Boolean).sort()[0],
    depositPercent: previous?.depositPercent ?? 30,
    adjustments: previous?.adjustments ?? "",
  };
  const form = useForm<QuoteInput>({ resolver: zodResolver(schema), defaultValues: defaults });
  const values = useWatch({ control: form.control });
  const { isDirty, isSubmitting } = form.formState;
  useUnsavedChanges(isDirty && !isSubmitting, tForm("unsavedConfirm"));
  const total = inputTotal(quote, values);
  const deposit = depositOf(total, values.depositPercent ?? 0);
  const next = (previous?.versionNo ?? 0) + 1;

  const onSubmit = useFormSubmit(form, async (input) => {
    await send.mutate(input);
    form.reset(input);
    toast.success(t("sent", { no: next, name: quote.contactName }));
    onDone?.();
  });

  return (
    <Panel>
      <PanelHeader title={next > 1 ? t("composeAgain", { no: next }) : t("compose")} description={t("composeHint")} />
      <form onSubmit={onSubmit} noValidate>
        <PanelBody>
          <FieldGroup>
            <OptionCards
              label={t("pricing")}
              value={values.priceMode}
              onValueChange={(priceMode) => form.setValue("priceMode", priceMode, { shouldDirty: true })}
              options={[
                { value: "PER_PAX", title: t("pricingPerPerson"), detail: t("pricingPerPersonHint") },
                { value: "TOTAL", title: t("pricingTotal"), detail: t("pricingTotalHint") },
              ]}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {values.priceMode === "TOTAL" ? (
                <NumberField
                  control={form.control}
                  name="totalAmount"
                  label={t("totalAmount")}
                  min={0}
                  step={100_000}
                  required
                />
              ) : (
                <>
                  <NumberField
                    control={form.control}
                    name="adultPrice"
                    label={t("adultPrice")}
                    min={0}
                    step={10_000}
                    required
                  />
                  {quote.children > 0 ? (
                    <NumberField
                      control={form.control}
                      name="childPrice"
                      label={t("childPrice")}
                      min={0}
                      step={10_000}
                      required
                    />
                  ) : null}
                </>
              )}
              <TextField
                control={form.control}
                name="departDate"
                label={t("agreedDate")}
                type="date"
                min={today}
                required
              />
              <NumberField
                control={form.control}
                name="depositPercent"
                label={t("depositPercent")}
                min={0}
                max={100}
                required
              />
              <TextField
                control={form.control}
                name="validUntil"
                label={t("validUntil")}
                type="date"
                min={today}
                max={values.departDate || undefined}
                required
              />
            </div>
            <TextareaField
              control={form.control}
              name="adjustments"
              label={t("changes")}
              description={t("changesHint")}
              rows={3}
              maxLength={2000}
            />
          </FieldGroup>
        </PanelBody>
        <PanelFooter className="flex-wrap items-center justify-between gap-3">
          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div>
              <dt className="text-[13px] text-muted-foreground">{t("total")}</dt>
              <dd className="text-lg font-semibold tabular-nums">{formatCurrency(total, locale)}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-muted-foreground">
                {t("deposit", { percent: values.depositPercent ?? 0 })}
              </dt>
              <dd className="text-lg font-semibold tabular-nums">{formatCurrency(deposit, locale)}</dd>
            </div>
          </dl>
          <div className="flex gap-2">
            {onDone ? (
              <Button variant="ghost" onClick={onDone}>
                {t("cancelEdit")}
              </Button>
            ) : null}
            <Button type="submit" disabled={send.isPending}>
              <SendIcon aria-hidden="true" />
              {next > 1 ? t("sendAgain", { no: next }) : t("send")}
            </Button>
          </div>
        </PanelFooter>
      </form>
    </Panel>
  );
}
