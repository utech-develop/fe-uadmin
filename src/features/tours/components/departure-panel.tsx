"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarPlusIcon, ChevronDownIcon, EllipsisVerticalIcon, UsersRoundIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { CompanyTourDetail, TourDeparture } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { useDepartureGroupCodes } from "@/shared/data/events";
import { useTourDeparturesQuery } from "@/shared/data/tours";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { NumberField, TextField } from "@/shared/ui/form/form-fields";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { ProgressBar } from "@/shared/ui/progress-bar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { TextLink } from "@/shared/ui/text-link";
import { cn } from "@/shared/utils/cn";
import { addDays, formatCurrency, formatDate, todayIso } from "@/shared/utils/format";

import { useDepartureGroup, useSaveDeparture, useSetDepartureStatus } from "../api/queries";
import { departureState, type DepartureState } from "../types/sales";
import { createDepartureSchema, DEPARTURE_DEFAULTS, type DepartureInput } from "../types/tours";

const STATE_BADGE: Record<DepartureState, "default" | "neutral" | "warning" | "destructive" | "info"> = {
  open: "default",
  low: "warning",
  full: "info",
  closed: "neutral",
  cancelled: "destructive",
  past: "neutral",
};

function DepartureDialog({
  tourId,
  editing,
  template,
  taken,
  open,
  onOpenChange,
  trigger,
}: {
  tourId: number;
  editing?: TourDeparture;
  /** Price and seats to start from. */
  template?: TourDeparture;
  /** Dates that already have a departure. */
  taken: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: ReactNode;
}) {
  const t = useTranslations("tours");
  const tv = useTranslations("validation");
  const tCommon = useTranslations("common");
  const save = useSaveDeparture(tourId);
  const today = todayIso();
  const held = editing?.seatsHeld ?? 0;
  const [extra, setExtra] = useState<string[]>([]);
  const schema = useMemo(() => createDepartureSchema(tv), [tv]);
  const source = editing ?? template;
  const values: DepartureInput = {
    ...DEPARTURE_DEFAULTS,
    adultPrice: source?.adultPrice ?? undefined,
    childPrice: source?.childPrice ?? undefined,
    capacity: source?.capacity ?? DEPARTURE_DEFAULTS.capacity,
    departDate: editing?.departDate ?? "",
  };
  const form = useForm<DepartureInput>({ resolver: zodResolver(schema), values });
  const first = useWatch({ control: form.control, name: "departDate" });
  const chosen = [first, ...extra].filter(Boolean);
  const isFree = (date: string) => date > today && !taken.includes(date) && !chosen.includes(date);

  const onSubmit = useFormSubmit(form, async (input) => {
    const others = taken.filter((date) => date !== editing?.departDate);
    if (input.departDate <= today) return form.setError("departDate", { message: t("dateAfterToday") });
    if (others.includes(input.departDate)) return form.setError("departDate", { message: t("dateTaken") });
    if (input.capacity < held) return form.setError("capacity", { message: t("capacityBelowHeld", { held }) });
    if (input.adultPrice === undefined || input.adultPrice < 10_000) {
      return form.setError("adultPrice", { message: tv("min", { min: "10.000" }) });
    }
    if (input.childPrice === undefined) return form.setError("childPrice", { message: tv("required") });
    if (input.childPrice > input.adultPrice) return form.setError("childPrice", { message: t("childAboveAdult") });
    for (const departDate of editing ? [input.departDate] : [input.departDate, ...extra]) {
      await save.mutate({ id: editing?.id, values: { ...input, departDate } });
    }
    toast.success(editing ? tCommon("saved") : t("departuresAdded", { count: 1 + extra.length }));
    onOpenChange(false);
  });

  const addWeeks = () => {
    const last = [...chosen].sort().at(-1);
    if (!last) return;
    setExtra((list) => [...list, ...[7, 14, 21, 28].map((days) => addDays(last, days)).filter(isFree)]);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          form.reset(values);
          setExtra([]);
        }
        onOpenChange(next);
      }}
      trigger={trigger}
      title={editing ? t("editDeparture") : t("addDeparture")}
      description={held ? t("seatsHeldNote", { held }) : t("addDepartureHint")}
      submitLabel={editing ? tCommon("save") : t("addDepartures", { count: Math.max(1, chosen.length) })}
      isPending={save.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <TextField
          control={form.control}
          name="departDate"
          label={editing ? t("departDate") : t("firstDate")}
          type="date"
          min={addDays(today, 1)}
          required
        />
        {editing ? null : (
          <div className="flex flex-col gap-2">
            {extra.length ? (
              <ChipGroup label={t("moreDates")}>
                {extra.map((date) => (
                  <Chip
                    key={date}
                    selected
                    aria-label={t("removeDate", { date: formatDate(date) })}
                    onClick={() => setExtra((list) => list.filter((item) => item !== date))}
                  >
                    {formatDate(date)}
                    <XIcon aria-hidden="true" className="size-3.5" />
                  </Chip>
                ))}
              </ChipGroup>
            ) : null}
            <Button variant="outline" size="sm" className="w-fit" disabled={!first} onClick={addWeeks}>
              <CalendarPlusIcon aria-hidden="true" />
              {t("addFourWeeks")}
            </Button>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField
            control={form.control}
            name="capacity"
            label={t("capacityPerDay")}
            min={Math.max(1, held)}
            required
          />
          <NumberField
            control={form.control}
            name="adultPrice"
            label={t("adultPrice")}
            min={0}
            step={10_000}
            required
          />
          <NumberField
            control={form.control}
            name="childPrice"
            label={t("childPrice")}
            min={0}
            step={10_000}
            required
          />
        </div>
      </FieldGroup>
    </FormDialog>
  );
}

/** What a group is made from: the tour and its programme. */
type GroupSource = Pick<CompanyTourDetail, "tour" | "itinerary">;

function DepartureRows({
  rows,
  detail,
  canManage,
  onEdit,
  onCancel,
}: {
  rows: TourDeparture[];
  detail: GroupSource;
  canManage: boolean;
  onEdit: (row: TourDeparture) => void;
  onCancel: (row: TourDeparture) => void;
}) {
  const t = useTranslations("tours");
  const tState = useTranslations("tours.departureState");
  const locale = useLocale();
  const today = todayIso();
  const setStatus = useSetDepartureStatus(detail.tour.id);
  const canGroup = usePermission("event:create");
  const groupCodes = useDepartureGroupCodes();
  const group = useDepartureGroup(detail);
  const price = (value: number | null) => (value === null ? "—" : formatCurrency(value, locale));
  return rows.map((row) => {
    const [held, capacity] = [row.seatsHeld ?? 0, row.capacity ?? 0];
    const date = formatDate(row.departDate);
    const state = departureState(row, today);
    const isPast = state === "past";
    const groupCode = groupCodes?.get(row.id);
    return (
      <TableRow key={row.id}>
        <TableCell className="font-medium whitespace-nowrap tabular-nums">{date}</TableCell>
        <TableCell className="text-right whitespace-nowrap tabular-nums">{price(row.adultPrice)}</TableCell>
        <TableCell className="text-right whitespace-nowrap tabular-nums">{price(row.childPrice)}</TableCell>
        <TableCell>
          <div className="flex min-w-28 flex-col gap-1">
            <span className="text-[13px] tabular-nums">
              {held}/{capacity}
            </span>
            <ProgressBar
              value={held}
              max={capacity}
              label={t("seatsHeld")}
              valueText={`${held}/${capacity}`}
              tone={held >= capacity * 0.9 ? "warning" : "primary"}
            />
          </div>
        </TableCell>
        <TableCell>
          <Badge variant={STATE_BADGE[state]}>{tState(state)}</Badge>
        </TableCell>
        <TableCell className="whitespace-nowrap">
          {groupCode ? (
            <TextLink href={`/events/${groupCode}`}>{groupCode}</TextLink>
          ) : groupCodes && canGroup && !isPast && state !== "cancelled" && held > 0 ? (
            <Button
              size="xs"
              variant="outline"
              disabled={group.isPending}
              onClick={() =>
                void group
                  .run(row)
                  .then(({ group: { code }, failedStops }) =>
                    failedStops
                      ? toast.warning(t("groupStopsMissing", { code, count: failedStops }))
                      : toast.success(t("groupMade", { code })),
                  )
                  .catch(() => undefined)
              }
            >
              <UsersRoundIcon aria-hidden="true" />
              {t("makeGroup")}
            </Button>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </TableCell>
        {canManage ? (
          <TableCell className="text-right">
            {isPast || state === "cancelled" ? null : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" aria-label={t("departureActions", { date })}>
                    <EllipsisVerticalIcon aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => onEdit(row)}>{t("editDeparture")}</DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() =>
                      void setStatus
                        .run({ id: row.id, status: row.status === "CLOSED" ? "OPEN" : "CLOSED" }, t("departureChanged"))
                        .catch(() => undefined)
                    }
                  >
                    {row.status === "CLOSED" ? t("openSale") : t("closeSale")}
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onSelect={() => onCancel(row)}>
                    {t("departureAction.CANCELLED")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </TableCell>
        ) : null}
      </TableRow>
    );
  });
}

/** Dates of one tour with price and seats: add several at once, stop selling, cancel, make the group. */
export function DeparturePanel({ detail }: { detail: GroupSource }) {
  const tourId = detail.tour.id;
  const t = useTranslations("tours");
  const canManage = usePermission("tour:manage");
  const query = useTourDeparturesQuery(tourId);
  const setStatus = useSetDepartureStatus(tourId);
  const [adding, setAdding] = useState(false);
  const [showPast, setShowPast] = useState(false);
  const [editing, setEditing] = useState<TourDeparture | null>(null);
  const [cancelling, setCancelling] = useState<TourDeparture | null>(null);
  const today = todayIso();
  const all = [...(query.data ?? [])].sort((a, b) => (a.departDate ?? "").localeCompare(b.departDate ?? ""));
  const upcoming = all.filter((row) => (row.departDate ?? "") >= today);
  const past = all.filter((row) => (row.departDate ?? "") < today).reverse();
  const taken = all.flatMap((row) => (row.departDate && row.status !== "CANCELLED" ? [row.departDate] : []));

  const addButton = canManage ? (
    <DepartureDialog
      tourId={tourId}
      template={upcoming.filter((row) => row.status === "OPEN").at(-1) ?? upcoming.at(-1) ?? past[0]}
      taken={taken}
      open={adding}
      onOpenChange={setAdding}
      trigger={
        <Button variant="outline" size="sm">
          <CalendarPlusIcon aria-hidden="true" />
          {t("addDeparture")}
        </Button>
      }
    />
  ) : null;

  const head = (
    <TableHeader>
      <TableRow>
        <TableHead>{t("departDate")}</TableHead>
        <TableHead className="text-right">{t("adultPrice")}</TableHead>
        <TableHead className="text-right">{t("childPrice")}</TableHead>
        <TableHead>{t("seatsHeld")}</TableHead>
        <TableHead>{t("status")}</TableHead>
        <TableHead>{t("group")}</TableHead>
        {canManage ? (
          <TableHead>
            <span className="sr-only">{t("actions")}</span>
          </TableHead>
        ) : null}
      </TableRow>
    </TableHeader>
  );
  const rowProps = { detail, canManage, onEdit: setEditing, onCancel: setCancelling };

  return (
    <Panel>
      <PanelHeader
        title={t("departuresAndPrices")}
        count={upcoming.length}
        actions={all.length ? addButton : undefined}
      />
      <QueryState query={query}>
        {() =>
          all.length ? (
            <>
              {upcoming.length ? (
                <Table>
                  {head}
                  <TableBody>
                    <DepartureRows rows={upcoming} {...rowProps} />
                  </TableBody>
                </Table>
              ) : (
                <EmptyState title={t("noUpcoming")} description={t("noDeparturesHint")} />
              )}
              {past.length ? (
                <div className="border-t px-4.5 py-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-expanded={showPast}
                    className="-ml-2.5"
                    onClick={() => setShowPast((v) => !v)}
                  >
                    <ChevronDownIcon
                      aria-hidden="true"
                      className={cn("transition-transform", showPast && "rotate-180")}
                    />
                    {t("pastDepartures", { count: past.length })}
                  </Button>
                </div>
              ) : null}
              {showPast ? (
                <Table>
                  {head}
                  <TableBody>
                    <DepartureRows rows={past} {...rowProps} />
                  </TableBody>
                </Table>
              ) : null}
            </>
          ) : (
            <EmptyState title={t("noDepartures")} description={t("noDeparturesHint")} action={addButton} />
          )
        }
      </QueryState>
      {editing ? (
        <DepartureDialog
          tourId={tourId}
          editing={editing}
          taken={taken}
          open
          onOpenChange={(open) => !open && setEditing(null)}
        />
      ) : null}
      <ConfirmDialog
        open={cancelling !== null}
        onOpenChange={(open) => !open && setCancelling(null)}
        title={t("cancelDepartureTitle", { date: formatDate(cancelling?.departDate) })}
        description={t("cancelDepartureHint", { held: cancelling?.seatsHeld ?? 0 })}
        confirmLabel={t("departureAction.CANCELLED")}
        destructive
        onConfirm={async () => {
          if (!cancelling) return;
          await setStatus.run({ id: cancelling.id, status: "CANCELLED" }, t("departureChanged"));
        }}
      />
    </Panel>
  );
}
