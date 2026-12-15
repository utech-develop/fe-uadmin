import { cn } from "@/shared/utils/cn";

export type BarSegment = {
  label: string;
  value: number;
  /** Fixed meaning per colour: `done` finished, `doing` in progress, `todo` not started. */
  tone: "done" | "doing" | "todo";
};

const FILL = { done: "bg-chart-1", doing: "bg-chart-2", todo: "bg-chart-3" };

/**
 * One thin bar split into states, with a legend that carries the numbers.
 * Green and amber are close for some colour-blind readers, so the legend and
 * the gaps between segments must stay.
 */
export function StackedBar({
  label,
  segments,
  className,
}: {
  label: string;
  segments: BarSegment[];
  className?: string;
}) {
  const summary = segments.map((segment) => `${segment.label} ${segment.value}`).join(", ");
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div
        role="img"
        aria-label={`${label}: ${summary}`}
        className="flex h-2 w-full gap-0.5 overflow-hidden rounded-[2px]"
      >
        {segments.some((segment) => segment.value > 0) ? (
          segments
            .filter((segment) => segment.value > 0)
            .map((segment) => (
              <span
                key={segment.label}
                title={`${segment.label}: ${segment.value}`}
                className={cn("h-full min-w-1", FILL[segment.tone])}
                style={{ flexGrow: segment.value }}
              />
            ))
        ) : (
          <span className="h-full flex-1 bg-muted" />
        )}
      </div>
      <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-foreground-soft">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-[2px]", FILL[segment.tone])} />
            {segment.label}
            <span className="font-medium text-foreground tabular-nums">{segment.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
