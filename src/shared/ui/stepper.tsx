"use client";

import { CheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/utils/cn";

export type Step = { id: string; title: string; detail?: string };

/** Steps of a long form such as "Tạo sự kiện". Finished steps can be reopened; later ones are locked. */
export function Stepper({
  label,
  steps,
  current,
  onStepClick,
  className,
}: {
  label: string;
  steps: Step[];
  /** Index of the step being filled in. */
  current: number;
  onStepClick?: (index: number) => void;
  className?: string;
}) {
  const t = useTranslations("ui");
  return (
    <ol aria-label={label} className={cn("grid auto-cols-fr grid-flow-col gap-2", className)}>
      {steps.map((step, index) => {
        const state = index < current ? "done" : index === current ? "current" : "todo";
        return (
          <li key={step.id} aria-current={state === "current" ? "step" : undefined}>
            <button
              type="button"
              disabled={state === "todo" || !onStepClick}
              onClick={() => onStepClick?.(index)}
              className={cn(
                "flex min-h-14 w-full items-center justify-center gap-3 rounded-md border bg-card p-2.5 text-left shell:justify-start shell:px-3.5",
                state === "current" && "border-primary bg-row-hover shadow-[0_0_0_1px_var(--primary)]",
                state === "todo" && "bg-transparent text-muted-foreground",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-7.5 shrink-0 items-center justify-center rounded-full border-2 border-input font-semibold",
                  state === "done" && "border-primary bg-accent text-accent-foreground",
                  state === "current" && "border-primary bg-primary text-primary-foreground",
                )}
              >
                {state === "done" ? <CheckIcon className="size-4" /> : index + 1}
              </span>
              <span className="min-w-0 max-shell:sr-only">
                <span className="block truncate font-medium">{step.title}</span>
                {step.detail ? (
                  <span className="block truncate text-xs text-muted-foreground">{step.detail}</span>
                ) : null}
                <span className="sr-only"> ({t(`step_${state}`)})</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
