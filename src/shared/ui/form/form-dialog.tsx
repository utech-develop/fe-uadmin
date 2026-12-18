"use client";

import { Loader2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode, SubmitEventHandler } from "react";

import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

type FormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Button that opens the dialog. Omit it when the parent controls `open` (a row's edit button). */
  trigger?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** The action itself: "Thêm nhân viên". */
  submitLabel: ReactNode;
  isPending: boolean;
  submitDisabled?: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  size?: "sm" | "default" | "wide";
  children: ReactNode;
};

/** Dialog that is one form: header, scrolling fields, cancel and submit. Pair with `useFormSubmit`. */
export function FormDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  submitLabel,
  isPending,
  submitDisabled = false,
  onSubmit,
  size,
  children,
}: FormDialogProps) {
  const t = useTranslations("common");
  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent size={size} {...(description ? {} : { "aria-describedby": undefined })}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <form
          className="contents"
          onSubmit={(event) => {
            // React events leave the portal: without this, a dialog opened inside a page form submits that form too.
            event.stopPropagation();
            void onSubmit(event);
          }}
          noValidate
        >
          <DialogBody>{children}</DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={isPending}>
                {t("cancel")}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isPending || submitDisabled}>
              {isPending ? <Loader2Icon aria-hidden="true" className="animate-spin" /> : null}
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
