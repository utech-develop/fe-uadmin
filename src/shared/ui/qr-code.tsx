import { QRCodeSVG } from "qrcode.react";

import { cn } from "@/shared/utils/cn";

/** Ticket or check-in code on a white card. `label` says what scanning it does. */
export function QrCode({
  value,
  label,
  size = 160,
  className,
}: {
  value: string;
  label: string;
  size?: number;
  className?: string;
}) {
  return (
    <div className={cn("inline-block w-fit rounded-md border bg-card p-3.5 leading-none", className)}>
      <QRCodeSVG value={value} size={size} level="M" role="img" aria-label={label} title={label} />
    </div>
  );
}
