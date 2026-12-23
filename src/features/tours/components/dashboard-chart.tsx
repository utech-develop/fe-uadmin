"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { formatDate } from "@/shared/utils/format";

import type { Bucket } from "../types/dashboard";

const WIDTH = 640;
const HEIGHT = 220;
const PAD = { top: 12, right: 8, bottom: 26, left: 48 };

const label = (bucket: Bucket) => formatDate(bucket.last).slice(0, 5);
const period = (bucket: Bucket) =>
  bucket.first === bucket.last
    ? formatDate(bucket.last)
    : `${formatDate(bucket.first).slice(0, 5)} – ${formatDate(bucket.last)}`;

/** Round top of the scale: 1, 2 or 5 times a power of ten. */
function niceMax(value: number) {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 5, 10].find((step) => step * power >= value) ?? 10) * power;
}

/** Tiny trend line under a headline number. Decorative: the number says it in words. */
export function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  const step = values.length > 1 ? 120 / (values.length - 1) : 120;
  const points = values.map((value, index) => `${(index * step).toFixed(1)},${(30 - (value / max) * 26).toFixed(1)}`);
  return (
    <svg viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true" className="h-8 w-full">
      <polyline points={`0,32 ${points.join(" ")} 120,32`} className="fill-primary/10 stroke-none" />
      <polyline
        points={points.join(" ")}
        fill="none"
        className="stroke-primary"
        strokeWidth={1.75}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** This period as bars, the period before as a dashed line on the same scale. */
export function DashboardChart({
  buckets,
  format,
  formatAxis,
  showTable,
}: {
  buckets: Bucket[];
  format: (value: number) => string;
  formatAxis: (value: number) => string;
  showTable: boolean;
}) {
  const t = useTranslations("tourDashboard");
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(...buckets.flatMap((bucket) => [bucket.value, bucket.previous])));
  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const slot = plotWidth / buckets.length;
  const barWidth = Math.max(3, Math.min(28, slot * 0.6));
  const y = (value: number) => PAD.top + plotHeight - (value / top) * plotHeight;
  const x = (index: number) => PAD.left + slot * index + slot / 2;
  const every = Math.ceil(buckets.length / 8);
  const line = buckets.map((bucket, index) => `${x(index).toFixed(1)},${y(bucket.previous).toFixed(1)}`).join(" ");
  const current = active === null ? null : buckets[active];

  if (showTable) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("period")}</TableHead>
            <TableHead className="text-right">{t("thisPeriod")}</TableHead>
            <TableHead className="text-right">{t("previousPeriod")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {buckets.map((bucket) => (
            <TableRow key={bucket.last}>
              <TableCell className="tabular-nums">{period(bucket)}</TableCell>
              <TableCell className="text-right tabular-nums">{format(bucket.value)}</TableCell>
              <TableCell className="text-right text-muted-foreground tabular-nums">{format(bucket.previous)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  return (
    <div className="relative px-4.5 pt-2 pb-3">
      <ul className="mb-2 flex gap-4 text-[13px] text-foreground-soft">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-xs bg-primary" />
          {t("thisPeriod")}
        </li>
        <li className="flex items-center gap-1.5">
          <svg aria-hidden="true" width="16" height="4" className="text-muted-foreground">
            <line x1="0" y1="2" x2="16" y2="2" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" />
          </svg>
          {t("previousPeriod")}
        </li>
      </ul>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={t("chartLabel")}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((share) => (
          <g key={share}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(top * share)}
              y2={y(top * share)}
              className="stroke-border"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 8}
              y={y(top * share) + 4}
              textAnchor="end"
              className="fill-muted-foreground text-[11px]"
            >
              {formatAxis(top * share)}
            </text>
          </g>
        ))}
        {buckets.map((bucket, index) => {
          const height = Math.max(0, y(0) - y(bucket.value));
          return (
            <g key={bucket.last}>
              {height > 0 ? (
                <path
                  d={`M${x(index) - barWidth / 2},${y(0)} v${-Math.max(0, height - 4)} q0,-4 4,-4 h${barWidth - 8} q4,0 4,4 v${Math.max(0, height - 4)} z`}
                  className={active === index ? "fill-primary-hover" : "fill-primary"}
                />
              ) : null}
              {(buckets.length - 1 - index) % every === 0 ? (
                <text x={x(index)} y={HEIGHT - 8} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                  {label(bucket)}
                </text>
              ) : null}
            </g>
          );
        })}
        <polyline
          points={line}
          fill="none"
          className="stroke-muted-foreground"
          strokeWidth={2}
          strokeDasharray="5 4"
          strokeLinejoin="round"
        />
        {buckets.map((bucket, index) => (
          <rect
            key={bucket.last}
            x={PAD.left + slot * index}
            y={PAD.top}
            width={slot}
            height={plotHeight}
            fill="transparent"
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
          />
        ))}
      </svg>
      {current && active !== null ? (
        <div
          role="status"
          className="pointer-events-none absolute top-8 z-10 -translate-x-1/2 rounded-md bg-foreground px-2.5 py-1.5 text-xs whitespace-nowrap text-background shadow-md"
          style={{ left: `calc(${((x(active) / WIDTH) * 100).toFixed(2)}% )` }}
        >
          <p className="font-medium">{period(current)}</p>
          <p className="tabular-nums">
            {t("thisPeriod")}: {format(current.value)}
          </p>
          <p className="tabular-nums opacity-80">
            {t("previousPeriod")}: {format(current.previous)}
          </p>
        </div>
      ) : null}
    </div>
  );
}
