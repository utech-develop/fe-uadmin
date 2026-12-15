"use client";

import { useId, type ReactNode } from "react";

import { Checkbox } from "@/shared/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { cn } from "@/shared/utils/cn";

export type CardOption<T extends string = string> = {
  value: T;
  title: ReactNode;
  detail?: ReactNode;
  /** Icon or avatar between the control and the text. */
  media?: ReactNode;
  disabled?: boolean;
};

const cardClass =
  "flex min-h-13 cursor-pointer items-center gap-2.5 rounded-md border bg-card px-3 py-2 hover:border-primary has-data-checked:border-primary has-data-checked:bg-row-hover has-data-checked:shadow-[0_0_0_1px_var(--primary)] has-disabled:cursor-not-allowed has-disabled:opacity-50 has-disabled:hover:border-border";

function CardText({ option }: { option: CardOption }) {
  return (
    <>
      {option.media}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{option.title}</span>
        {option.detail ? <span className="block text-xs text-muted-foreground">{option.detail}</span> : null}
      </span>
    </>
  );
}

const gridClass = "grid grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))] gap-2";

/** Pick exactly one: event type, sending channel. */
export function OptionCards<T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: {
  label: string;
  options: CardOption<T>[];
  value: T | undefined;
  onValueChange: (value: T) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <RadioGroup
      aria-label={label}
      value={value ?? ""}
      onValueChange={(next) => onValueChange(next as T)}
      className={cn(gridClass, className)}
    >
      {options.map((option) => (
        <label key={option.value} htmlFor={`${id}-${option.value}`} className={cardClass}>
          <RadioGroupItem id={`${id}-${option.value}`} value={option.value} disabled={option.disabled} />
          <CardText option={option} />
        </label>
      ))}
    </RadioGroup>
  );
}

/** Pick any number: guides for an event, people to notify. */
export function PickCards<T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: {
  label: string;
  options: CardOption<T>[];
  value: readonly T[];
  onValueChange: (value: T[]) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className={cn(gridClass, className)}>
      {options.map((option) => (
        <label key={option.value} htmlFor={`${id}-${option.value}`} className={cardClass}>
          <Checkbox
            id={`${id}-${option.value}`}
            checked={value.includes(option.value)}
            disabled={option.disabled}
            onCheckedChange={(checked) =>
              onValueChange(checked === true ? [...value, option.value] : value.filter((item) => item !== option.value))
            }
          />
          <CardText option={option} />
        </label>
      ))}
    </div>
  );
}
