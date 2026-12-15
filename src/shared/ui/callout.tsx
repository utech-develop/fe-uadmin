import { CircleAlertIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

const TONES = {
  /** Invitation or neutral tip. */
  tint: { className: "border-transparent bg-accent", icon: null },
  info: { className: "border-transparent bg-info-soft", icon: <InfoIcon className="text-info" /> },
  /** Something the user should do soon. */
  warning: { className: "border-warning-border bg-warning-soft", icon: <TriangleAlertIcon className="text-warning" /> },
  /** Something failed or is blocked. */
  destructive: {
    className: "border-destructive-border bg-destructive-soft",
    icon: <CircleAlertIcon className="text-destructive" />,
  },
};

type CalloutProps = {
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  tone?: keyof typeof TONES;
  /** `alert` for an error that appears after an action, `status` for a result. Omit for static notes. */
  role?: "alert" | "status";
  className?: string;
};

/** Notice inside a page or form. */
export function Callout({ title, children, action, tone = "tint", role, className }: CalloutProps) {
  const { className: toneClass, icon } = TONES[tone];
  return (
    <div
      role={role}
      className={cn("flex flex-wrap items-center gap-3 rounded-md border px-4 py-3 text-sm", toneClass, className)}
    >
      <div className="flex min-w-0 flex-1 basis-60 gap-2.5">
        {icon ? (
          <span aria-hidden="true" className="mt-0.5 shrink-0 [&>svg]:size-4">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          {title ? <p className="font-medium">{title}</p> : null}
          {children ? <div className="text-foreground-soft">{children}</div> : null}
        </div>
      </div>
      {action}
    </div>
  );
}
