"use client";

import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { toast } from "sonner";

import type { Booking } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { Button } from "@/shared/ui/button";

import { useTicketBooking } from "../api/queries";

/** Puts the guests of a paid booking into the departure's group. */
export function TicketBookingButton({
  booking,
  slug,
  ...props
}: { booking: Booking; slug?: string | null } & Pick<ComponentProps<typeof Button>, "size" | "variant">) {
  const t = useTranslations("sales");
  const ticket = useTicketBooking();
  const canCreate = usePermission("event:create");
  const canUpdate = usePermission("event:update");
  if (!canCreate || !canUpdate) return null;
  return (
    <Button
      {...props}
      disabled={ticket.isPending}
      onClick={() =>
        void ticket
          .run({ booking, slug })
          .then(({ group, guests, failedGuests, failedStops }) =>
            failedGuests || failedStops
              ? toast.warning(t("ticketedPartly", { group: group.code, guests: failedGuests, stops: failedStops }))
              : toast.success(t("ticketed", { guests, group: group.code })),
          )
          .catch(() => undefined)
      }
    >
      {t("assign")}
    </Button>
  );
}
