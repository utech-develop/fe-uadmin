import { CheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

export type ProgressStep = { id: string; title: ReactNode; detail?: ReactNode };

/** Vertical steps of a booking or a quote: done up to `current`, the next one highlighted. */
export function ProgressSteps({
  label,
  steps,
  done,
}: {
  label: string;
  steps: ProgressStep[];
  /** How many steps are done. */
  done: number;
}) {
  const t = useTranslations("sales");
  return (
    <ol aria-label={label} className="flex flex-col">
      {steps.map((step, index) => {
        const isDone = index < done;
        const isNow = index === done;
        return (
          <li
            key={step.id}
            aria-current={isNow ? "step" : undefined}
            className="relative grid grid-cols-[24px_1fr] gap-2.5 pb-3.5 last:pb-0"
          >
            {index < steps.length - 1 ? (
              <span aria-hidden="true" className="absolute top-6 bottom-0 left-[11px] w-0.5 bg-border" />
            ) : null}
            <span
              aria-hidden="true"
              className={cn(
                "relative flex size-6 items-center justify-center rounded-full border bg-card text-[11px] font-semibold text-muted-foreground",
                isDone && "border-primary bg-primary text-primary-foreground",
                isNow && "border-primary text-primary",
              )}
            >
              {isDone ? <CheckIcon className="size-3" /> : index + 1}
            </span>
            <span className={cn("text-sm", !isDone && !isNow && "text-muted-foreground")}>
              {step.title}
              {isDone ? <span className="sr-only"> ({t("stepDone")})</span> : null}
              {step.detail ? (
                <span className="block text-[13px] text-muted-foreground tabular-nums">{step.detail}</span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
