"use client";

import { PhoneIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import type { CompanyBooking } from "@/shared/api/contract";
import { Button } from "@/shared/ui/button";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { DescriptionList } from "@/shared/ui/description-list";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/shared/ui/dialog";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { StatusBadge } from "@/shared/ui/status-badge";
import { TextLink } from "@/shared/ui/text-link";
import { formatCurrency, formatDate, formatDateTime, maskPhone } from "@/shared/utils/format";

import { useBookingStatus, useTicketBooking } from "../api/queries";
import { ProgressSteps } from "./progress-steps";
import { bookingGuests, bookingTotal, CANCEL_REASONS, CLOSED_BOOKINGS } from "../types/sales";

const STEPS = ["PENDING", "CONFIRMED", "PAID", "TICKETED"] as const;

/** The next step of a booking, shown in the table row and the dialog. */
export function BookingNextAction({ booking, size = "sm" }: { booking: CompanyBooking; size?: "sm" | "default" }) {
  const t = useTranslations("sales");
  const status = useBookingStatus();
  const ticket = useTicketBooking();
  const isBusy = status.variables?.booking.code === booking.code || ticket.variables?.code === booking.code;
  if (booking.status === "PENDING") {
    return (
      <Button
        size={size}
        disabled={isBusy}
        onClick={() =>
          void status
            .run({ booking, status: "CONFIRMED" }, t("confirmed", { code: booking.code }))
            .catch(() => undefined)
        }
      >
        {size === "sm" ? t("confirmShort") : t("confirm")}
      </Button>
    );
  }
  if (booking.status === "CONFIRMED") {
    return (
      <Button
        size={size}
        variant={size === "sm" ? "outline" : "default"}
        disabled={isBusy}
        onClick={() =>
          void status
            .run(
              { booking, status: "PAID" },
              t("paid", { amount: formatCurrency(bookingTotal(booking)), name: booking.contactName ?? "" }),
            )
            .catch(() => undefined)
        }
      >
        {t("markPaid")}
      </Button>
    );
  }
  if (booking.status === "PAID") {
    return (
      <Button
        size={size}
        variant={size === "sm" ? "outline" : "default"}
        disabled={isBusy}
        onClick={() =>
          void ticket
            .run(booking)
            .then((result) =>
              toast.success(t("ticketed", { guests: bookingGuests(result), group: result.eventCode ?? "" })),
            )
            .catch(() => undefined)
        }
      >
        {t("assign")}
      </Button>
    );
  }
  return null;
}

function CancelDialog({
  booking,
  open,
  onOpenChange,
}: {
  booking: CompanyBooking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("sales");
  const status = useBookingStatus();
  const [reason, setReason] = useState<(typeof CANCEL_REASONS)[number] | null>(null);
  const [isMissing, setIsMissing] = useState(false);
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        setReason(null);
        setIsMissing(false);
        onOpenChange(next);
      }}
      title={t("cancelTitle", { code: booking.code })}
      description={t("cancelHint", { guests: bookingGuests(booking) })}
      submitLabel={t("cancel")}
      isPending={status.isPending}
      onSubmit={(event) => {
        event.preventDefault();
        if (!reason) return setIsMissing(true);
        void status
          .run(
            { booking, status: "CANCELLED", reason: t(`cancelReason.${reason}`) },
            t("cancelled", { code: booking.code, guests: bookingGuests(booking) }),
          )
          .then(
            () => onOpenChange(false),
            () => undefined,
          );
      }}
    >
      <ChipGroup label={t("reason")}>
        {CANCEL_REASONS.map((item) => (
          <Chip key={item} selected={reason === item} onClick={() => (setReason(item), setIsMissing(false))}>
            {t(`cancelReason.${item}`)}
          </Chip>
        ))}
      </ChipGroup>
      {isMissing ? (
        <p role="alert" className="mt-2 text-[13px] text-destructive">
          {t("reasonRequired")}
        </p>
      ) : null}
    </FormDialog>
  );
}

/** Everything about one booking, its progress and the next step. */
export function BookingDialog({ booking, onClose }: { booking: CompanyBooking | null; onClose: () => void }) {
  const t = useTranslations("sales");
  const locale = useLocale();
  const [isCancelling, setIsCancelling] = useState(false);
  if (!booking) return null;
  const isClosed = CLOSED_BOOKINGS.includes(booking.status);
  const current = STEPS.indexOf(booking.status as (typeof STEPS)[number]);
  const times = [booking.createdAt, booking.confirmedAt, booking.paidAt, booking.ticketedAt];
  const money = (value: number | null) => (value === null ? "—" : formatCurrency(value, locale));
  const total = bookingTotal(booking);

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("bookingTitle", { code: booking.code })}</DialogTitle>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge name="bookingStatus" value={booking.status} />
              {isClosed && booking.cancelReason ? (
                <span className="text-[13px] text-muted-foreground">{booking.cancelReason}</span>
              ) : null}
            </div>
            <DescriptionList
              items={[
                {
                  label: t("customer"),
                  value: (
                    <>
                      <span className="font-medium">{booking.contactName}</span> ·{" "}
                      <span className="tabular-nums">{maskPhone(booking.contactPhone)}</span>
                    </>
                  ),
                },
                {
                  label: t("tour"),
                  value: booking.tourSlug ? (
                    <TextLink href={`/tours/${booking.tourSlug}`}>{booking.tourTitle}</TextLink>
                  ) : (
                    (booking.tourTitle ?? "—")
                  ),
                },
                { label: t("departDate"), value: formatDate(booking.departDate) },
                {
                  label: t("guests"),
                  value: t("guestCount", { adults: booking.adults ?? 0, children: booking.children ?? 0 }),
                },
                {
                  label: t("estimate"),
                  value: (
                    <>
                      <span className="font-semibold tabular-nums">{money(total)}</span>{" "}
                      <span className="text-[13px] text-muted-foreground tabular-nums">
                        {t("estimateDetail", {
                          adults: booking.adults ?? 0,
                          adult: money(booking.adultPrice),
                          children: booking.children ?? 0,
                          child: money(booking.childPrice),
                        })}
                      </span>
                    </>
                  ),
                },
                ...(booking.note ? [{ label: t("note"), value: booking.note }] : []),
                ...(booking.eventCode
                  ? [
                      {
                        label: t("group"),
                        value: (
                          <TextLink href={`/events/${booking.eventCode}/participants`}>{booking.eventCode}</TextLink>
                        ),
                      },
                    ]
                  : []),
              ]}
            />
            {isClosed ? null : (
              <ProgressSteps
                label={t("progress")}
                done={booking.status === "TICKETED" ? STEPS.length : current + 1}
                steps={STEPS.map((step, index) => ({
                  id: step,
                  title: t(`step.${step}`),
                  detail:
                    step === "CONFIRMED" && booking.status === "CONFIRMED" && booking.holdExpiresAt
                      ? t("holdUntil", { time: formatDateTime(booking.holdExpiresAt) })
                      : index <= current && times[index]
                        ? formatDateTime(times[index])
                        : undefined,
                }))}
              />
            )}
          </DialogBody>
          <DialogFooter className="flex-wrap">
            {isClosed ? (
              <Button variant="outline" onClick={onClose}>
                {t("close")}
              </Button>
            ) : (
              <>
                {booking.status !== "TICKETED" ? (
                  <Button variant="ghost" className="sm:mr-auto" onClick={() => setIsCancelling(true)}>
                    {t("cancel")}
                  </Button>
                ) : null}
                {booking.contactPhone ? (
                  <Button asChild variant="outline">
                    <a href={`tel:${booking.contactPhone.replace(/\s+/g, "")}`}>
                      <PhoneIcon aria-hidden="true" />
                      {t("call")}
                    </a>
                  </Button>
                ) : null}
                <BookingNextAction booking={booking} size="default" />
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <CancelDialog booking={booking} open={isCancelling} onOpenChange={setIsCancelling} />
    </>
  );
}
