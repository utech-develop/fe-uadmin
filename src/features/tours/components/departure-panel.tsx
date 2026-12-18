"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarPlusIcon, EllipsisVerticalIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { TourDeparture } from "@/shared/api/contract";
import { DEPARTURE_STATUSES, type DepartureStatus } from "@/shared/api/enums";
import { usePermission } from "@/shared/auth/use-permission";
import { useTourDeparturesQuery } from "@/shared/data/tours";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { NumberField, TextField } from "@/shared/ui/form/form-fields";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { ProgressBar } from "@/shared/ui/progress-bar";
import { StatusBadge } from "@/shared/ui/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { formatCurrency, formatDate, todayIso } from "@/shared/utils/format";

import { useSaveDeparture, useSetDepartureStatus } from "../api/queries";
import { createDepartureSchema, DEPARTURE_DEFAULTS, type DepartureInput } from "../types/tours";

function DepartureDialog({
  tourId,
  editing,
  template,
  open,
  onOpenChange,
  trigger,
}: {
  tourId: number;
  editing?: TourDeparture;
  /** Price and seats to start from. */
  template?: TourDeparture;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: ReactNode;
}) {
  const t = useTranslations("tours");
  const tv = useTranslations("validation");
  const tCommon = useTranslations("common");
  const save = useSaveDeparture(tourId);
  const held = editing?.seatsHeld ?? 0;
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
  const onSubmit = useFormSubmit(form, async (input) => {
    if (input.capacity < held) {
      form.setError("capacity", { message: t("capacityBelowHeld", { held }) });
      return;
    }
    await save.mutate({ id: editing?.id, values: input });
    toast.success(editing ? tCommon("saved") : t("departureAdded"));
    onOpenChange(false);
  });
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(values);
        onOpenChange(next);
      }}
      trigger={trigger}
      title={editing ? t("editDeparture") : t("addDeparture")}
      description={held ? t("seatsHeldNote", { held }) : undefined}
      submitLabel={editing ? tCommon("save") : t("addDeparture")}
      isPending={save.isPending}
      onSubmit={onSubmit}
    >
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            control={form.control}
            name="departDate"
            label={t("departDate")}
            type="date"
            min={todayIso()}
            required
          />
          <NumberField control={form.control} name="capacity" label={t("capacity")} min={Math.max(1, held)} required />
          <NumberField control={form.control} name="adultPrice" label={t("adultPrice")} min={0} step={1000} />
          <NumberField control={form.control} name="childPrice" label={t("childPrice")} min={0} step={1000} />
        </div>
      </FieldGroup>
    </FormDialog>
  );
}

/** Dates of one tour with price and seats: add, change, stop taking guests, cancel. */
export function DeparturePanel({ tourId }: { tourId: number }) {
  const t = useTranslations("tours");
  const tStatus = useTranslations("tours.departureAction");
  const locale = useLocale();
  const canManage = usePermission("tour:manage");
  const query = useTourDeparturesQuery(tourId);
  const setStatus = useSetDepartureStatus(tourId);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<TourDeparture | null>(null);
  const [cancelling, setCancelling] = useState<TourDeparture | null>(null);
  const rows = [...(query.data ?? [])].sort((a, b) => (a.departDate ?? "").localeCompare(b.departDate ?? ""));
  const price = (value: number | null) => (value === null ? "—" : formatCurrency(value, locale));

  const addButton = canManage ? (
    <DepartureDialog
      tourId={tourId}
      template={rows.at(-1)}
      open={adding}
      onOpenChange={setAdding}
      trigger={
        <Button variant="outline">
          <CalendarPlusIcon aria-hidden="true" />
          {t("addDeparture")}
        </Button>
      }
    />
  ) : null;

  return (
    <Panel>
      <PanelHeader title={t("departures")} count={query.data?.length} actions={rows.length ? addButton : undefined} />
      <QueryState query={query}>
        {() =>
          rows.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("departDate")}</TableHead>
                  <TableHead>{t("price")}</TableHead>
                  <TableHead>{t("seats")}</TableHead>
                  <TableHead>{t("status")}</TableHead>
                  {canManage ? (
                    <TableHead>
                      <span className="sr-only">{t("actions")}</span>
                    </TableHead>
                  ) : null}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => {
                  const [held, capacity] = [row.seatsHeld ?? 0, row.capacity ?? 0];
                  const date = formatDate(row.departDate);
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium whitespace-nowrap tabular-nums">{date}</TableCell>
                      <TableCell className="whitespace-nowrap tabular-nums">
                        {price(row.adultPrice)}
                        <span className="block text-[13px] text-muted-foreground">
                          {t("childPriceOf", { price: price(row.childPrice) })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex min-w-28 flex-col gap-1">
                          <span className="text-[13px] tabular-nums">
                            {held}/{capacity}
                            {held >= capacity ? ` · ${t("full")}` : ""}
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
                        <StatusBadge name="departureStatus" value={row.status} />
                      </TableCell>
                      {canManage ? (
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon-sm" aria-label={t("departureActions", { date })}>
                                <EllipsisVerticalIcon aria-hidden="true" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => setEditing(row)}>{t("editDeparture")}</DropdownMenuItem>
                              {DEPARTURE_STATUSES.filter((status) => status !== row.status).map((status) => (
                                <DropdownMenuItem
                                  key={status}
                                  variant={status === "CANCELLED" ? "destructive" : "default"}
                                  onSelect={() =>
                                    status === "CANCELLED" ? setCancelling(row) : void change(row, status)
                                  }
                                >
                                  {tStatus(status)}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      ) : null}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <EmptyState title={t("noDepartures")} description={t("noDeparturesHint")} action={addButton} />
          )
        }
      </QueryState>
      {editing ? (
        <DepartureDialog tourId={tourId} editing={editing} open onOpenChange={(open) => !open && setEditing(null)} />
      ) : null}
      <ConfirmDialog
        open={cancelling !== null}
        onOpenChange={(open) => !open && setCancelling(null)}
        title={t("cancelDepartureTitle", { date: formatDate(cancelling?.departDate) })}
        description={t("cancelDepartureHint", { held: cancelling?.seatsHeld ?? 0 })}
        confirmLabel={tStatus("CANCELLED")}
        destructive
        onConfirm={async () => {
          if (!cancelling) return;
          await setStatus.run({ id: cancelling.id, status: "CANCELLED" }, t("departureChanged"));
        }}
      />
    </Panel>
  );

  function change(row: TourDeparture, status: DepartureStatus) {
    return setStatus.run({ id: row.id, status }, t("departureChanged")).catch(() => undefined);
  }
}
