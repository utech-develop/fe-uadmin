import { cn } from "@/shared/utils/cn";

type ProgressBarProps = {
  value: number;
  max: number;
  /** What is measured, for screen readers: "Đã điểm danh". */
  label: string;
  /** Value in words, e.g. "71 trên 84 người". Defaults to the percentage. */
  valueText?: string;
  /** `warning`/`destructive` for quotas that are nearly or fully used. */
  tone?: "primary" | "warning" | "destructive";
  className?: string;
};

const FILL = { primary: "bg-primary", warning: "bg-chart-2", destructive: "bg-destructive" };

/** Share of a known total. Always show the numbers as text next to it. */
export function ProgressBar({ value, max, label, valueText, tone = "primary", className }: ProgressBarProps) {
  const ratio = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-valuetext={valueText ?? `${Math.round(ratio * 100)}%`}
      className={cn("h-2 w-full overflow-hidden rounded-[2px] bg-muted", className)}
    >
      <div className={cn("h-full rounded-[2px]", FILL[tone])} style={{ width: `${ratio * 100}%` }} />
    </div>
  );
}
