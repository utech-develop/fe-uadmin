"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { SearchIcon, TicketIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { ApiError } from "@/shared/api/api-error";
import type { Booking } from "@/shared/api/contract";
import { useCompanyBookingsQuery, usePublishedToursQuery, useTourDeparturesQuery } from "@/shared/data/tours";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useNow } from "@/shared/hooks/use-now";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { DescriptionList } from "@/shared/ui/description-list";
import { EmptyState } from "@/shared/ui/feedback/states";
import { TextField } from "@/shared/ui/form/form-fields";
import { ReasonDialog } from "@/shared/ui/form/reason-dialog";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { PhoneLink } from "@/shared/ui/phone-link";
import { RouteProgress, type RouteState } from "@/shared/ui/route-progress";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { formatCurrency, formatDate, formatDateTime } from "@/shared/utils/format";

import { useBookings } from "../api/queries";
import { BookingTable } from "../components/booking-table";
import { TicketBookingButton } from "../components/ticket-booking-button";
import { createLookupSchema, type BookingStatusChange, type LookupInput } from "../types/tours";

const CLOSED = ["CANCELLED", "EXPIRED"];

function BookingCard({
  booking,
  isPending,
  onChange,
}: {
  booking: Booking;
  isPending: boolean;
  onChange: (status: BookingStatusChange, reason?: string) => Promise<unknown>;
}) {
  const t = useTranslations("bookings");
  const locale = useLocale();
  const now = useNow();
  const [isCancelling, setIsCancelling] = useState(false);
  const tours = usePublishedToursQuery();
  const departures = useTourDeparturesQuery(booking.tourId ?? undefined);
  const tour = tours.data?.find((item) => item.id === booking.tourId);
  const departure = departures.data?.find((item) => item.id === booking.departureId);
  const isClosed = CLOSED.includes(booking.status);
  const isTicketed = booking.status === "TICKETED";
  const isPaid = isTicketed || booking.status === "PAID";
  const isConfirmed = isPaid || booking.status === "CONFIRMED";
  const isWaiting = !isClosed && !isConfirmed;
  const holdEnded = isWaiting && booking.holdExpiresAt !== null && Date.parse(booking.holdExpiresAt) < now;
  const hasLeft = Boolean(departure?.departDate && Date.parse(departure.departDate) < now);
  const state = (done: boolean, current: boolean): RouteState => (done ? "past" : current ? "now" : "todo");
  const money = (value: number | null) => (value === null ? "—" : formatCurrency(value, locale));

  return (
    <Panel accent={isWaiting}>
      <PanelHeader
        title={booking.code}
        description={booking.createdAt ? t("createdAt", { time: formatDateTime(booking.createdAt) }) : undefined}
        badges={
          <StatusBadge name="bookingStatus" value={booking.status} variant={isClosed ? "destructive" : undefined} />
        }
      />
      <PanelBody>
        {isClosed ? null : (
          <RouteProgress
            label={t("progress")}
            stops={[
              { id: "held", time: formatDateTime(booking.createdAt), title: t("stepRequested"), state: "past" },
              {
                id: "confirmed",
                time: formatDateTime(booking.confirmedAt),
                title: t("stepConfirmed"),
                state: state(isConfirmed, isWaiting),
              },
              {
                id: "paid",
                time: formatDateTime(booking.paidAt),
                title: t("stepPaid"),
                state: state(isPaid, booking.status === "CONFIRMED"),
              },
              {
                id: "left",
                time: formatDate(departure?.departDate),
                title: t("stepLeft"),
                state: state(isPaid && hasLeft, isPaid && !hasLeft),
              },
            ]}
          />
        )}
        {holdEnded ? (
          <Callout tone="warning">{t("holdEnded", { time: formatDateTime(booking.holdExpiresAt) })}</Callout>
        ) : null}
        <DescriptionList
          items={[
            {
              label: t("tour"),
              value: tour ? (
                <TextLink href={`/tours/${tour.slug}`}>{tour.title}</TextLink>
              ) : (
                t("tourNumber", { id: booking.tourId ?? "—" })
              ),
            },
            { label: t("departDate"), value: formatDate(departure?.departDate) || "—" },
            { label: t("customer"), value: booking.contactName ?? "—" },
            {
              label: t("phone"),
              value: booking.contactPhone ? (
                <PhoneLink phone={booking.contactPhone} name={booking.contactName ?? ""} reveal />
              ) : (
                "—"
              ),
            },
            { label: t("email"), value: booking.contactEmail || "—" },
            {
              label: t("guests"),
              value: t("guestCount", { adults: booking.adults ?? 0, children: booking.children ?? 0 }),
            },
            {
              label: t("price"),
              value: t("priceDetail", { adult: money(booking.adultPrice), child: money(booking.childPrice) }),
            },
            { label: t("total"), value: <strong>{money(booking.totalAmount)}</strong> },
            ...(isWaiting && booking.holdExpiresAt
              ? [{ label: t("holdUntil"), value: formatDateTime(booking.holdExpiresAt) }]
              : []),
          ]}
        />
      </PanelBody>
      {isClosed || isTicketed ? null : (
        <PanelFooter className="flex flex-wrap justify-end gap-2">
          <ReasonDialog
            open={isCancelling}
            onOpenChange={setIsCancelling}
            trigger={<Button variant="outline">{t("cancel")}</Button>}
            title={t("cancelTitle", { code: booking.code })}
            description={t("cancelHint")}
            label={t("cancelReason")}
            submitLabel={t("cancel")}
            isPending={isPending}
            onSubmit={(reason) => onChange("CANCELLED", reason)}
          />
          {holdEnded ? (
            <ConfirmDialog
              trigger={<Button variant="outline">{t("expire")}</Button>}
              title={t("expireTitle", { code: booking.code })}
              description={t("expireHint")}
              confirmLabel={t("expire")}
              destructive
              onConfirm={() => onChange("EXPIRED")}
            />
          ) : null}
          {isWaiting ? (
            <Button disabled={isPending} onClick={() => void onChange("CONFIRMED").catch(() => undefined)}>
              {t("confirm")}
            </Button>
          ) : null}
          {booking.status === "CONFIRMED" ? (
            <ConfirmDialog
              trigger={<Button disabled={isPending}>{t("markPaid")}</Button>}
              title={t("markPaidTitle", { amount: money(booking.totalAmount) })}
              description={t("markPaidHint")}
              confirmLabel={t("markPaid")}
              onConfirm={() => onChange("PAID")}
            />
          ) : null}
          {isPaid ? <TicketBookingButton booking={booking} slug={tour?.slug} /> : null}
        </PanelFooter>
      )}
    </Panel>
  );
}

/** Bookings by code and phone, for a backend that cannot list a company's bookings. */
function BookingLookup() {
  const t = useTranslations("bookings");
  const tv = useTranslations("validation");
  const tPages = useTranslations("pages");
  const { bookings, find, setStatus } = useBookings();
  const [selected, setSelected] = useState("");
  const schema = useMemo(() => createLookupSchema(tv), [tv]);
  const form = useForm<LookupInput>({ resolver: zodResolver(schema), defaultValues: { code: "", phone: "" } });
  const current = bookings.find((item) => item.code === selected);
  const onSubmit = useFormSubmit(form, async (values) => {
    try {
      const booking = await find.mutate(values);
      setSelected(booking.code);
      form.reset();
    } catch (error) {
      if (typeof error === "object" && error !== null && "status" in error && error.status === 404) {
        form.setError("code", { message: t("notFound") });
        return;
      }
      throw error;
    }
  });

  return (
    <>
      <PageHeader title={tPages("bookings.title")} description={tPages("bookings.description")} />
      <Panel>
        <form onSubmit={onSubmit} noValidate>
          <PanelBody className="flex-row flex-wrap items-start">
            <TextField
              control={form.control}
              name="code"
              label={t("code")}
              placeholder="UNU-A1B2C3"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={40}
              className="min-w-52 flex-1"
              required
            />
            <TextField
              control={form.control}
              name="phone"
              label={t("phone")}
              type="tel"
              placeholder="09xxxxxxxx"
              autoComplete="off"
              maxLength={10}
              className="min-w-52 flex-1"
              required
            />
            <Button type="submit" disabled={find.isPending} className="mt-5.5">
              <SearchIcon aria-hidden="true" />
              {t("find")}
            </Button>
          </PanelBody>
        </form>
      </Panel>
      <PageColumns
        aside={
          <Panel>
            <PanelHeader title={t("recent")} count={bookings.length} description={t("recentHint")} />
            {bookings.length ? (
              <ItemList>
                {bookings.map((booking) => (
                  <ItemRow
                    key={booking.code}
                    title={
                      <button
                        type="button"
                        aria-current={booking.code === current?.code}
                        className="underline-offset-2 hover:underline aria-[current=true]:text-accent-foreground"
                        onClick={() => setSelected(booking.code)}
                      >
                        {booking.code}
                      </button>
                    }
                    detail={booking.contactName ?? undefined}
                    trailing={<StatusBadge name="bookingStatus" value={booking.status} />}
                  />
                ))}
              </ItemList>
            ) : (
              <p className="px-4.5 py-4 text-muted-foreground">{t("recentEmpty")}</p>
            )}
          </Panel>
        }
      >
        {current ? (
          <BookingCard
            key={current.code}
            booking={current}
            isPending={setStatus.isPending}
            onChange={(status, reason = "") =>
              setStatus.run({ booking: current, status, reason }, t(`changed_${status}`, { code: current.code }))
            }
          />
        ) : (
          <Panel>
            <EmptyState icon={<TicketIcon strokeWidth={1.5} />} title={t("start")} description={t("startHint")} />
          </Panel>
        )}
      </PageColumns>
    </>
  );
}

/** Bookings from the Unou portal, newest first, to confirm, mark paid and put into a group. */
export function BookingPage() {
  const tPages = useTranslations("pages");
  const query = useCompanyBookingsQuery();
  if (query.error instanceof ApiError && query.error.isNotFound) return <BookingLookup />;
  return (
    <>
      <PageHeader title={tPages("bookings.title")} description={tPages("bookings.description")} />
      <BookingTable />
    </>
  );
}
