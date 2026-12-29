"use client";

import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Controller, useFieldArray, useFormContext, useWatch } from "react-hook-form";

import { useDestinationsQuery, useTourCategoriesQuery } from "@/shared/data/tours";
import { Button } from "@/shared/ui/button";
import { CoverImage } from "@/shared/ui/cover-image";
import { FieldGroup, FieldTitle } from "@/shared/ui/field";
import { FileDropzone } from "@/shared/ui/file-dropzone";
import { NumberField, SearchSelectField, TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { OptionCards, PickCards } from "@/shared/ui/option-card";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { slugify } from "@/shared/utils/format";

import { useUploadTourImage } from "../api/queries";
import { MAX_IMAGE_MB, MAX_TOUR_DAYS, type TourInput } from "../types/tours";

export function TourInfoStep() {
  const t = useTranslations("tours");
  const { control, setValue, getFieldState, formState } = useFormContext<TourInput>();
  // A saved tour keeps its link: changing it breaks every link already shared.
  const hasLink = Boolean(formState.defaultValues?.slug);
  const { isSubmitted } = formState;
  const categories = useTourCategoriesQuery();
  return (
    <Panel id="title" className="scroll-mt-20">
      <PanelHeader title={t("stepInfo")} />
      <PanelBody>
        <FieldGroup>
          <TextField
            control={control}
            name="title"
            label={t("name")}
            placeholder={t("namePlaceholder")}
            maxLength={120}
            required
            // The link follows the name until somebody edits it.
            onInput={(event) => {
              if (hasLink) return;
              if (getFieldState("slug").isDirty && getFieldState("slug").isTouched) return;
              setValue("slug", slugify(event.currentTarget.value), { shouldDirty: true, shouldValidate: isSubmitted });
            }}
          />
          <TextField
            control={control}
            name="slug"
            label={t("slug")}
            description={hasLink ? t("slugEditHint") : t("slugHint")}
            maxLength={160}
            autoCapitalize="none"
            spellCheck={false}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SearchSelectField
              control={control}
              name="categoryId"
              label={t("category")}
              placeholder={t("choose")}
              options={(categories.data ?? []).map((item) => ({ value: String(item.id), label: item.name }))}
              required
            />
            <TextField
              control={control}
              name="departFrom"
              label={t("departFrom")}
              placeholder={t("departFromPlaceholder")}
              maxLength={120}
              required
            />
            <TextField
              control={control}
              name="durationDays"
              label={t("durationDays")}
              description={t("dayHint")}
              readOnly
            />
            <NumberField
              control={control}
              name="durationNights"
              label={t("durationNights")}
              min={0}
              max={MAX_TOUR_DAYS}
              required
            />
          </div>
          <TextField
            control={control}
            name="code"
            label={t("code")}
            description={t("codeHint")}
            maxLength={20}
            autoComplete="off"
          />
          <TextField
            control={control}
            name="transport"
            label={t("transport")}
            placeholder={t("transportPlaceholder")}
            maxLength={200}
          />
          <TextareaField control={control} name="description" label={t("description")} rows={5} maxLength={10_000} />
          <TextField control={control} name="pickup" label={t("pickup")} maxLength={300} />
          <TextareaField control={control} name="summary" label={t("summaryShort")} rows={2} maxLength={200} />
        </FieldGroup>
      </PanelBody>
    </Panel>
  );
}

function DayPanel({ index, onDelete }: { index: number; onDelete?: () => void }) {
  const t = useTranslations("tours");
  const tCommon = useTranslations("common");
  const { control } = useFormContext<TourInput>();
  const { fields, append, remove } = useFieldArray({ control, name: `days.${index}.stops` });
  return (
    <Panel>
      <PanelHeader
        title={t("dayNumber", { day: index + 1 })}
        actions={
          onDelete ? (
            <Button variant="outline" size="sm" onClick={onDelete}>
              {tCommon("remove")}
            </Button>
          ) : null
        }
      />
      <PanelBody>
        <TextField
          control={control}
          name={`days.${index}.title`}
          label={t("dayTitle")}
          placeholder={t("dayTitlePlaceholder")}
          maxLength={200}
          required
        />
        {fields.length ? (
          <ul className="flex flex-col gap-3">
            {fields.map((field, at) => (
              <li key={field.id} className="grid grid-cols-[112px_minmax(0,1fr)_32px] items-start gap-2">
                <TextField control={control} name={`days.${index}.stops.${at}.atTime`} label={t("time")} type="time" />
                <TextField
                  control={control}
                  name={`days.${index}.stops.${at}.title`}
                  label={t("activity")}
                  maxLength={250}
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="mt-6.5"
                  aria-label={t("removeActivity", { number: at + 1, day: index + 1 })}
                  onClick={() => remove(at)}
                >
                  <Trash2Icon aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
        <Button variant="outline" size="sm" className="w-fit" onClick={() => append({ atTime: "", title: "" })}>
          <PlusIcon aria-hidden="true" />
          {t("addActivity")}
          <span className="sr-only">
            {" "}
            {tCommon("add")} {t("dayNumber", { day: index + 1 })}
          </span>
        </Button>
      </PanelBody>
    </Panel>
  );
}

export function TourDaysStep() {
  const t = useTranslations("tours");
  const { control, setValue, getValues } = useFormContext<TourInput>();
  const { fields, append, remove } = useFieldArray({ control, name: "days" });
  return (
    <div id="days" className="flex scroll-mt-20 flex-col gap-3">
      {fields.map((field, index) => (
        <DayPanel
          key={field.id}
          index={index}
          onDelete={
            fields.length > 1
              ? () => {
                  remove(index);
                  setValue("durationDays", fields.length - 1);
                  if (getValues("durationNights") >= fields.length) setValue("durationNights", fields.length - 1);
                }
              : undefined
          }
        />
      ))}
      <Button
        variant="outline"
        disabled={fields.length >= MAX_TOUR_DAYS}
        onClick={() => {
          append({ title: "", stops: [] });
          setValue("durationDays", fields.length + 1);
        }}
      >
        <PlusIcon aria-hidden />
        {t("addDay")}
      </Button>
    </div>
  );
}

function Selling() {
  const t = useTranslations("tours"),
    m = useTranslations("enums.saleMode");
  const { control, setValue } = useFormContext<TourInput>();
  const mode = useWatch({ control, name: "saleMode" });
  return (
    <Panel id="minimum" className="scroll-mt-20">
      <PanelHeader title={t("saleMode")} />
      <PanelBody>
        <OptionCards
          label={t("saleMode")}
          value={mode}
          options={(["JOIN", "PRIVATE", "BOTH"] as const).map((value) => ({ value, title: m(value) }))}
          onValueChange={(value) => {
            setValue("saleMode", value, { shouldDirty: true });
            if (value === "JOIN") {
              setValue("minGroupSize", 2);
              setValue("referencePrice", undefined);
            }
          }}
        />
        {mode !== "JOIN" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField control={control} name="minGroupSize" label={t("minGuests")} min={2} max={500} required />
            <NumberField control={control} name="referencePrice" label={t("refPrice")} min={0} />
          </div>
        )}
        {mode !== "PRIVATE" && <p className="text-sm text-muted-foreground">{t("saleHint")}</p>}
      </PanelBody>
    </Panel>
  );
}
function Services({ name }: { name: "included" | "excluded" }) {
  const t = useTranslations("tours");
  const { control, setValue } = useFormContext<TourInput>();
  const value = useWatch({ control, name });
  const lines = value
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <div className="flex flex-col gap-2">
      <TextareaField control={control} name={name} label={t(name)} rows={5} />
      <ChipGroup label={t(name)}>
        {(name === "included"
          ? [t("suggestions.0"), t("suggestions.1"), t("suggestions.2"), t("suggestions.3")]
          : [t("extras.0"), t("extras.1"), t("extras.2")]
        ).map((label) => (
          <Chip
            key={label}
            selected={lines.includes(label)}
            onClick={() =>
              setValue(
                name,
                (lines.includes(label) ? lines.filter((l) => l !== label) : [...lines, label]).join("\n"),
                { shouldDirty: true },
              )
            }
          >
            {label}
          </Chip>
        ))}
      </ChipGroup>
    </div>
  );
}
export function TourContentStep() {
  const t = useTranslations("tours");
  const tCommon = useTranslations("common");
  const { control, setValue, formState } = useFormContext<TourInput>();
  const { isSubmitted } = formState;
  const policy = useWatch({ control, name: "cancelPolicy" });
  const destinations = useDestinationsQuery();
  const { fields, append, remove, move } = useFieldArray({ control, name: "images" });
  const [primary, images] = useWatch({ control, name: ["primaryDestinationId", "images"] });
  const options = (destinations.data ?? []).map((item) => ({ value: String(item.id), label: item.name }));
  const upload = useUploadTourImage();
  /** One at a time, so a file that fails does not take the others with it. */
  const addImages = async (files: File[]) => {
    for (const file of files) {
      const image = await upload.run(file).catch(() => null);
      if (image) append(image, { shouldFocus: false });
    }
  };
  return (
    <>
      <Panel id="destination" className="scroll-mt-20">
        <PanelHeader title={t("destinations")} />
        <PanelBody>
          <SearchSelectField
            control={control}
            name="primaryDestinationId"
            label={t("primaryDestination")}
            placeholder={t("choose")}
            options={options}
            className="sm:max-w-100"
            required
          />
          {options.length > 1 ? (
            <Controller
              control={control}
              name="otherDestinationIds"
              render={({ field }) => (
                <div className="flex flex-col gap-2">
                  <FieldTitle>{t("otherDestinations")}</FieldTitle>
                  <PickCards
                    label={t("otherDestinations")}
                    options={options
                      .filter((item) => item.value !== primary)
                      .map((item) => ({ value: item.value, title: item.label }))}
                    value={field.value.filter((id) => id !== primary)}
                    onValueChange={field.onChange}
                  />
                </div>
              )}
            />
          ) : null}
        </PanelBody>
      </Panel>
      <Selling />
      <Panel id="images" className="scroll-mt-20">
        <PanelHeader title={t("images")} description={t("imagesHint")} count={fields.length} />
        {fields.length ? (
          <ul className="divide-y">
            {fields.map((field, index) => (
              <li key={field.id} className="flex flex-wrap items-start gap-4 px-4.5 py-4">
                <CoverImage src={images[index]?.url} alt="" className="h-20 w-30" />
                <div className="min-w-0 flex-1 basis-80">
                  <TextField
                    control={control}
                    name={`images.${index}.alt`}
                    label={index === 0 ? t("imageAltCover") : t("imageAlt")}
                    placeholder={t("imageAltPlaceholder")}
                    maxLength={250}
                  />
                </div>
                <div className="flex gap-1 sm:mt-6.5">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled={index === 0}
                    aria-label={`${tCommon("moveUp")} (${index + 1})`}
                    onClick={() => move(index, index - 1)}
                  >
                    <ArrowUpIcon aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled={index === fields.length - 1}
                    aria-label={`${tCommon("moveDown")} (${index + 1})`}
                    onClick={() => move(index, index + 1)}
                  >
                    <ArrowDownIcon aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${tCommon("remove")} (${index + 1})`}
                    onClick={() => remove(index)}
                  >
                    <Trash2Icon aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        <div className={fields.length ? "border-t px-4.5 py-4" : "px-4.5 py-4"}>
          <FileDropzone
            title={upload.isPending ? t("uploadingImages") : t("addImage")}
            description={t("imagesLimit", { max: MAX_IMAGE_MB })}
            accept="image/jpeg,image/png"
            maxSizeMb={MAX_IMAGE_MB}
            multiple
            disabled={upload.isPending}
            onFiles={(files) => void addImages(files)}
          />
        </div>
      </Panel>
      <TourDaysStep />
      <Panel id="included" className="scroll-mt-20">
        <PanelHeader title={t("services")} description={t("servicesHint")} />
        <PanelBody className="grid gap-4 sm:grid-cols-2">
          <Services name="included" />
          <Services name="excluded" />
        </PanelBody>
      </Panel>
      <Panel id="cancelPolicy" className="scroll-mt-20">
        <PanelHeader title={t("cancelPolicy")} />
        <PanelBody>
          <ChipGroup label={t("cancelPolicy")}>
            {([1, 2, 3] as const).map((i) => (
              <Chip
                key={i}
                selected={policy === t(`text${i}`)}
                onClick={() =>
                  setValue("cancelPolicy", t(`text${i}`), { shouldDirty: true, shouldValidate: isSubmitted })
                }
              >
                {t(`policy${i}`)}
              </Chip>
            ))}
          </ChipGroup>{" "}
          <TextareaField
            control={control}
            name="cancelPolicy"
            label={t("cancelPolicy")}
            placeholder={t("cancelPolicyPlaceholder")}
            rows={3}
            maxLength={4000}
            required
          />
        </PanelBody>
      </Panel>
    </>
  );
}
