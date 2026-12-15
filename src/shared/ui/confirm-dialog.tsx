"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";

type ConfirmDialogProps = {
  /** Button that opens the dialog. Omit it and control `open` from a menu item instead. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  /** Say what happens and whether it can be undone. */
  description: ReactNode;
  /** The action itself ("Khoá tài khoản"), never just "OK". */
  confirmLabel: string;
  destructive?: boolean;
  /** The dialog stays open while the promise runs and when it rejects; show the error as a toast. */
  onConfirm: () => void | Promise<unknown>;
};

/** Asks before lock, delete, reject, send to many people. */
export function ConfirmDialog({
  trigger,
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  destructive = false,
  onConfirm,
}: ConfirmDialogProps) {
  const t = useTranslations("common");
  const [innerOpen, setInnerOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  function changeOpen(next: boolean) {
    if (isPending) return;
    setInnerOpen(next);
    onOpenChange?.(next);
  }

  async function confirm() {
    setIsPending(true);
    const succeeded = await Promise.resolve()
      .then(onConfirm)
      .then(
        () => true,
        () => false,
      );
    setIsPending(false);
    if (!succeeded) return;
    setInnerOpen(false);
    onOpenChange?.(false);
  }

  return (
    <AlertDialog open={open ?? innerOpen} onOpenChange={changeOpen}>
      {trigger ? <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger> : null}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>{t("cancel")}</AlertDialogCancel>
          <Button variant={destructive ? "destructive" : "default"} onClick={() => void confirm()} disabled={isPending}>
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
