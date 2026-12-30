"use client";

import { CopyIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type { Participant, TravelEvent } from "@/shared/api/contract";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { QrCode } from "@/shared/ui/qr-code";

import { eventPeriod } from "./event-format";
import { hasTicket } from "../types/events";

/** One person's ticket, to show on screen or photograph. */
export function TicketDialog({
  event,
  participant,
  onClose,
  onSent,
  isPending,
}: {
  event: TravelEvent;
  participant: Participant | null;
  onClose: () => void;
  onSent?: (participant: Participant) => void;
  isPending: boolean;
}) {
  const t = useTranslations("events");
  const tCommon = useTranslations("common");
  const code = participant?.ticketCode ?? "";
  return (
    <Dialog open={participant !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{participant?.fullName}</DialogTitle>
          <DialogDescription>
            {event.name} · {eventPeriod(event)}
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col items-center gap-3 text-center">
          <QrCode value={code} label={t("ticketOf", { name: participant?.fullName ?? "" })} size={220} />
          <p className="text-lg font-semibold tabular-nums">{code}</p>
          {event.meetingPoint ? (
            <p className="text-muted-foreground">
              {t("meetingPoint")}: {event.meetingPoint}
            </p>
          ) : null}
        </DialogBody>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => void navigator.clipboard.writeText(code).then(() => toast.success(tCommon("copied")))}
          >
            <CopyIcon aria-hidden="true" />
            {t("copyCode")}
          </Button>
          {participant && onSent && !hasTicket(participant) ? (
            <Button disabled={isPending} onClick={() => onSent(participant)}>
              {t("markTicketSent")}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
