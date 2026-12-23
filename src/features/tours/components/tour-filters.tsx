"use client";

import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, type ReactNode } from "react";

import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { NativeSelect } from "@/shared/ui/native-select";
import { Panel, PanelBody, PanelFooter } from "@/shared/ui/panel";
import { formatCurrency, formatDate } from "@/shared/utils/format";

import { SEAT_FILTERS, TOUR_DURATIONS, TOUR_LIST_DEFAULTS, TOUR_ORDERS, type TourListFilters } from "../types/sales";
import { SALE_MODES } from "@/shared/api/enums";

type Option = { value: string; label: string };
type Props = {
  filters: TourListFilters;
  onChange: (patch: Partial<TourListFilters>) => void;
  destinations: Option[];
  categories: Option[];
  origins: string[];
};

/** Keys of the advanced panel; status and keyword sit in the toolbar. */
const PANEL_KEYS = [
  "destination",
  "category",
  "from",
  "mode",
  "duration",
  "priceMin",
  "priceMax",
  "dateFrom",
  "dateTo",
  "seats",
  "pending",
  "order",
] as const;

export const countAdvanced = (filters: TourListFilters) =>
  PANEL_KEYS.filter((key) => key !== "order" && filters[key]).length;

export function filterErrors(filters: TourListFilters) {
  return {
    price: Boolean(filters.priceMin && filters.priceMax && Number(filters.priceMin) > Number(filters.priceMax)),
    date: Boolean(filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo),
  };
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: (id: string) => ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className ?? "flex flex-col gap-1.5"}>
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
    </div>
  );
}

function Select({
  id,
  value,
  onChange,
  options,
  all,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  all: string;
}) {
  return (
    <NativeSelect id={id} value={value} onChange={(event) => onChange(event.target.value)} className="w-full">
      <option value="">{all}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </NativeSelect>
  );
}

/** "Lọc nâng cao": where, what kind, how long, price, dates, seats and order, all kept in the URL. */
export function TourFilterPanel({
  filters: applied,
  onChange: apply,
  destinations,
  categories,
  origins,
  countFor,
  onClose,
}: Props & { countFor: (filters: TourListFilters) => number; onClose: () => void }) {
  const t = useTranslations("tourList");
  const tCommon = useTranslations("common");
  const saleMode = useEnumLabel("saleMode");
  // Edits stay here until "Xong", so typing a price does not rewrite the URL on every key.
  const [filters, setFilters] = useState(applied);
  const onChange = (patch: Partial<TourListFilters>) => setFilters((current) => ({ ...current, ...patch }));
  const errors = filterErrors(filters);
  const matches = countFor(filters);
  const all = t("any");
  return (
    <Panel>
      <PanelBody className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label={t("destination")}>
          {(id) => (
            <Select
              id={id}
              value={filters.destination}
              onChange={(destination) => onChange({ destination })}
              options={destinations}
              all={all}
            />
          )}
        </Field>
        <Field label={t("category")}>
          {(id) => (
            <Select
              id={id}
              value={filters.category}
              onChange={(category) => onChange({ category })}
              options={categories}
              all={all}
            />
          )}
        </Field>
        <Field label={t("from")}>
          {(id) => (
            <Select
              id={id}
              value={filters.from}
              onChange={(from) => onChange({ from })}
              options={origins.map((place) => ({ value: place, label: place }))}
              all={all}
            />
          )}
        </Field>
        <Field label={t("mode")}>
          {(id) => (
            <Select
              id={id}
              value={filters.mode}
              onChange={(mode) => onChange({ mode })}
              options={SALE_MODES.map((mode) => ({ value: mode, label: saleMode(mode) }))}
              all={all}
            />
          )}
        </Field>
        <Field label={t("duration")}>
          {(id) => (
            <Select
              id={id}
              value={filters.duration}
              onChange={(duration) => onChange({ duration })}
              options={Object.keys(TOUR_DURATIONS).map((key) => ({
                value: key,
                label: t(`durationOption.${key as keyof typeof TOUR_DURATIONS}`),
              }))}
              all={all}
            />
          )}
        </Field>
        <Field label={t("seats")}>
          {(id) => (
            <Select
              id={id}
              value={filters.seats}
              onChange={(seats) => onChange({ seats })}
              options={SEAT_FILTERS.map((value) => ({ value, label: t(`seatOption.${value}`) }))}
              all={all}
            />
          )}
        </Field>
        <fieldset className="flex flex-col gap-1.5 sm:col-span-2">
          <legend className="mb-1.5 text-sm font-medium">{t("price")}</legend>
          <div className="flex items-center gap-2 [&>input]:min-w-0">
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              step={100_000}
              aria-label={t("priceMin")}
              placeholder={t("min")}
              value={filters.priceMin}
              aria-invalid={errors.price}
              onChange={(event) => onChange({ priceMin: event.target.value })}
            />
            <span aria-hidden="true">–</span>
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              step={100_000}
              aria-label={t("priceMax")}
              placeholder={t("max")}
              value={filters.priceMax}
              aria-invalid={errors.price}
              onChange={(event) => onChange({ priceMax: event.target.value })}
            />
          </div>
          {errors.price ? (
            <p role="alert" className="text-[13px] text-destructive">
              {t("priceError")}
            </p>
          ) : null}
        </fieldset>
        <fieldset className="flex flex-col gap-1.5 sm:col-span-2">
          <legend className="mb-1.5 text-sm font-medium">{t("dates")}</legend>
          <div className="flex items-center gap-2 [&>input]:min-w-0">
            <Input
              type="date"
              aria-label={t("dateFrom")}
              value={filters.dateFrom}
              aria-invalid={errors.date}
              onChange={(event) => onChange({ dateFrom: event.target.value })}
            />
            <span aria-hidden="true">–</span>
            <Input
              type="date"
              aria-label={t("dateTo")}
              value={filters.dateTo}
              aria-invalid={errors.date}
              onChange={(event) => onChange({ dateTo: event.target.value })}
            />
          </div>
          {errors.date ? (
            <p role="alert" className="text-[13px] text-destructive">
              {t("dateError")}
            </p>
          ) : null}
        </fieldset>
        <Field label={t("order")}>
          {(id) => (
            <NativeSelect
              id={id}
              value={filters.order || "updated"}
              onChange={(event) => onChange({ order: event.target.value === "updated" ? "" : event.target.value })}
              className="w-full"
            >
              {TOUR_ORDERS.map((order) => (
                <option key={order} value={order}>
                  {t(`orderOption.${order}`)}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Field label={t("pendingOnly")} className="flex items-center gap-2 self-end pb-2.5 [&>label]:order-2">
          {(id) => (
            <Checkbox
              id={id}
              checked={filters.pending === "1"}
              onCheckedChange={(checked) => onChange({ pending: checked === true ? "1" : "" })}
            />
          )}
        </Field>
      </PanelBody>
      <PanelFooter className="items-center justify-between">
        <p className="text-[13px] text-muted-foreground" aria-live="polite">
          {t("matches", { count: matches })}
        </p>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() => onChange(Object.fromEntries(PANEL_KEYS.map((key) => [key, TOUR_LIST_DEFAULTS[key]])))}
          >
            {tCommon("clearFilters")}
          </Button>
          <Button
            disabled={errors.price || errors.date}
            onClick={() => {
              apply(filters);
              onClose();
            }}
          >
            {t("done")}
          </Button>
        </div>
      </PanelFooter>
    </Panel>
  );
}

/** One removable chip per advanced filter in use. */
export function TourFilterChips({ filters, onChange, destinations, categories }: Omit<Props, "origins">) {
  const t = useTranslations("tourList");
  const saleMode = useEnumLabel("saleMode");
  const name = (options: Option[], value: string) => options.find((option) => option.value === value)?.label ?? value;
  const money = (value: string) => formatCurrency(Number(value));
  const chips: { key: string; label: string; clear: Partial<TourListFilters> }[] = [
    ...(filters.destination
      ? [{ key: "destination", label: name(destinations, filters.destination), clear: { destination: "" } }]
      : []),
    ...(filters.category
      ? [{ key: "category", label: name(categories, filters.category), clear: { category: "" } }]
      : []),
    ...(filters.from ? [{ key: "from", label: t("fromChip", { place: filters.from }), clear: { from: "" } }] : []),
    ...(filters.mode ? [{ key: "mode", label: saleMode(filters.mode), clear: { mode: "" } }] : []),
    ...(filters.duration && filters.duration in TOUR_DURATIONS
      ? [
          {
            key: "duration",
            label: t(`durationOption.${filters.duration as keyof typeof TOUR_DURATIONS}`),
            clear: { duration: "" },
          },
        ]
      : []),
    ...(filters.priceMin || filters.priceMax
      ? [
          {
            key: "price",
            label:
              filters.priceMin && filters.priceMax
                ? `${money(filters.priceMin)} – ${money(filters.priceMax)}`
                : filters.priceMin
                  ? t("priceFromChip", { price: money(filters.priceMin) })
                  : t("priceToChip", { price: money(filters.priceMax) }),
            clear: { priceMin: "", priceMax: "" },
          },
        ]
      : []),
    ...(filters.dateFrom || filters.dateTo
      ? [
          {
            key: "date",
            label: t("datesChip", { from: formatDate(filters.dateFrom) || "…", to: formatDate(filters.dateTo) || "…" }),
            clear: { dateFrom: "", dateTo: "" },
          },
        ]
      : []),
    ...(filters.seats && (SEAT_FILTERS as readonly string[]).includes(filters.seats)
      ? [
          {
            key: "seats",
            label: t(`seatOption.${filters.seats as (typeof SEAT_FILTERS)[number]}`),
            clear: { seats: "" },
          },
        ]
      : []),
    ...(filters.pending ? [{ key: "pending", label: t("pendingChip"), clear: { pending: "" } }] : []),
  ];
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ChipGroup label={t("activeFilters")}>
        {chips.map((chip) => (
          <Chip
            key={chip.key}
            selected
            aria-label={t("removeFilter", { name: chip.label })}
            onClick={() => onChange(chip.clear)}
          >
            {chip.label}
            <XIcon aria-hidden="true" className="size-3.5" />
          </Chip>
        ))}
      </ChipGroup>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onChange(Object.fromEntries(chips.flatMap((chip) => Object.entries(chip.clear))))}
      >
        {t("clearAll")}
      </Button>
    </div>
  );
}
