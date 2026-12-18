"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type ReactNode } from "react";

import { Textarea } from "@/shared/ui/textarea";

import { FormDialog } from "./form-dialog";

type Props = {
  trigger?: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Label of the reason, for example "Lý do huỷ". */
  label: string;
  submitLabel: string;
  isPending: boolean;
  /** Closes the dialog when it resolves; stays open when it rejects. */
  onSubmit: (reason: string) => Promise<unknown>;
};

/** Asks why before rejecting or cancelling something. The reason is required. */
export function ReasonDialog({ label, submitLabel, isPending, onSubmit, onOpenChange, ...dialog }: Props) {
  const tv = useTranslations("validation");
  const id = useId();
  const [reason, setReason] = useState("");
  const [isMissing, setIsMissing] = useState(false);
  const change = (open: boolean) => {
    setReason("");
    setIsMissing(false);
    onOpenChange(open);
  };
  return (
    <FormDialog
      {...dialog}
      onOpenChange={change}
      submitLabel={submitLabel}
      isPending={isPending}
      onSubmit={(event) => {
        event.preventDefault();
        if (!reason.trim()) return setIsMissing(true);
        void onSubmit(reason.trim()).then(
          () => change(false),
          () => undefined,
        );
      }}
    >
      <label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </label>
      <Textarea
        id={id}
        className="mt-2"
        rows={3}
        maxLength={500}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        aria-required
        aria-invalid={isMissing}
        aria-describedby={isMissing ? `${id}-error` : undefined}
      />
      {isMissing ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] text-destructive">
          {tv("required")}
        </p>
      ) : null}
    </FormDialog>
  );
}
