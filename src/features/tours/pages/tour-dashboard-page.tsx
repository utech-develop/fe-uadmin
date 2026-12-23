"use client";

import {
  AlertTriangleIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  BanknoteIcon,
  CalendarClockIcon,
  DownloadIcon,
  MessageSquareQuoteIcon,
  TicketIcon,
  UsersRoundIcon,
  UndoIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import { demoSales } from "../types/demo-sales";
import { useCompanyQuery, isVerified } from "@/shared/data/company";
import { useCurrentUser, usePermission } from "@/shared/auth/use-permission";
import { useCompanyBookingsQuery, useCompanyToursQuery, useDeparturesOf, useQuotesQuery } from "@/shared/data/tours";
import { useNow } from "@/shared/hooks/use-now";
import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { EmptyState, LoadingState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow, ToneIcon, type IconTone } from "@/shared/ui/item-list";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { ProgressBar } from "@/shared/ui/progress-bar";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { TextLink } from "@/shared/ui/text-link";
import { cn } from "@/shared/utils/cn";
import { addDays, dayKey, formatCurrency, formatDate, todayIso } from "@/shared/utils/format";
import { downloadXlsx } from "@/shared/utils/xlsx";

import { DashboardChart, Sparkline } from "../components/dashboard-chart";
import {
  DASHBOARD_METRICS,
  DASHBOARD_RANGES,
  fillOf,
  funnel,
  metricSeries,
  percentChange,
  periodBounds,
  periodStats,
  upcomingDepartures,
  type DashboardMetric,
  type DashboardRange,
} from "../types/dashboard";
import { departureState, hoursSince, sellsSeats, WON_BOOKINGS, bookingTotal, bookingGuests } from "../types/sales";

function Delta({ value, unit = "%", label }: { value: number | null; unit?: string; label: string }) {
  if (value === null) return <span className="text-xs text-muted-foreground">—</span>;
  const Icon = value >= 0 ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-sm px-1.5 py-0.5 text-xs font-semibold tabular-nums",
        value > 0
          ? "bg-accent text-accent-foreground"
          : value < 0
            ? "bg-destructive-soft text-destructive"
            : "bg-muted text-foreground-soft",
      )}
    >
      <Icon aria-hidden="true" className="size-3" />
      <span className="sr-only">{label} </span>
      {Math.abs(value)}
      {unit}
    </span>
  );
}

function Kpi({
  label,
  value,
  delta,
  hint,
  spark,
  footer,
}: {
  label: string;
  value: ReactNode;
  delta: ReactNode;
  hint: ReactNode;
  spark?: number[];
  /** Shown in place of the sparkline. */
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border bg-card px-4.5 py-3.5">
      {/* The change sits next to the label: next to a long amount it would wrap and push one card out of line. */}
      <div className="flex min-h-6 items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-foreground-soft">{label}</p>
        {delta}
      </div>
      <p className="text-2xl leading-tight font-semibold tabular-nums">{value}</p>
      <p className="text-[13px] text-muted-foreground">{hint}</p>
      {spark || footer ? <div className="mt-auto pt-1">{spark ? <Sparkline values={spark} /> : footer}</div> : null}
    </div>
  );
}

function TourDashboard({ demo = false }: { demo?: boolean }) {
  const t = useTranslations("tourDashboard");
  const tState = useTranslations("tours.departureState");
  const locale = useLocale();
  const now = useNow();
  const today = todayIso();
  const query = useCompanyToursQuery();
  const sample = demo ? demoSales(today, [t("sampleOne"), t("sampleTwo")]) : null;
  const tours = sample ? { data: sample.tours, isPending: false } : query;
  const bookingsQuery = useCompanyBookingsQuery();
  const quotes = useQuotesQuery();
  const actual = useDeparturesOf(demo ? [] : (tours.data ?? []).filter(sellsSeats).map((tour) => tour.id));
  const departures = sample ? { byTour: sample.byTour, isPending: false } : actual;
  const [range, setRange] = useState<DashboardRange>(30);
  const [metric, setMetric] = useState<DashboardMetric>("revenue");
  const [showTable, setShowTable] = useState(false);

  const bookings = sample?.bookings ?? bookingsQuery.data ?? [];
  const money = (value: number) => formatCurrency(value, locale);
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const current = periodStats(bookings, today, range);
  const previous = periodStats(bookings, today, range, 1);
  const series = metricSeries(bookings, metric, today, range);
  const sparks = Object.fromEntries(
    DASHBOARD_METRICS.map((item) => [item, metricSeries(bookings, item, today, range).map((bucket) => bucket.value)]),
  ) as Record<DashboardMetric, number[]>;
  const rateSpark = metricSeries(bookings, "requests", today, range).map((bucket) => (bucket.rate ?? 0) * 100);
  const bounds = periodBounds(today, range);
  const before = periodBounds(today, range, 1);
  const next30 = upcomingDepartures(tours.data ?? [], departures.byTour, today, 30);
  const fill = fillOf(next30.filter((item) => item.status === "OPEN"));
  const steps = funnel(current.rows);

  const pending = bookings.filter((item) => item.status === "PENDING");
  const oldestPending = Math.max(0, ...pending.map((item) => hoursSince(item.createdAt ?? "", now)));
  const newQuotes = (demo ? [] : (quotes.data ?? [])).filter((item) => item.status === "NEW");
  const oldestQuote = Math.max(0, ...newQuotes.map((item) => hoursSince(item.createdAt, now)));
  const dueToday = bookings.filter(
    (item) => item.status === "CONFIRMED" && item.holdExpiresAt && dayKey(item.holdExpiresAt) === today,
  );
  const rejected = (tours.data ?? []).filter((tour) => tour.status === "REJECTED");
  const noGroup = next30.filter(
    (item) => (item.departDate ?? "") <= addDays(today, 7) && (item.seatsHeld ?? 0) > 0 && !item.eventCode,
  );
  const thin = next30.filter(
    (item) =>
      (item.departDate ?? "") <= addDays(today, 14) && item.capacity && (item.seatsHeld ?? 0) / item.capacity < 0.4,
  );
  type Todo = {
    id: string;
    tone: IconTone;
    icon: ReactNode;
    title: string;
    detail: string;
    href: string;
    count: number;
  };
  const todos = (
    [
      {
        id: "pending",
        tone: oldestPending >= 2 ? ("destructive" as const) : ("warning" as const),
        icon: <TicketIcon />,
        title: t("todoPending"),
        detail: t("todoPendingHint", { hours: oldestPending }),
        href: "/bookings",
        count: pending.length,
      },
      {
        id: "quotes",
        tone: oldestQuote >= 12 ? ("destructive" as const) : ("warning" as const),
        icon: <MessageSquareQuoteIcon />,
        title: t("todoQuotes"),
        detail: t("todoQuotesHint", { hours: oldestQuote }),
        href: "/quotes?view=NEW",
        count: newQuotes.length,
      },
      {
        id: "due",
        tone: "warning" as const,
        icon: <BanknoteIcon />,
        title: t("todoDue"),
        detail: t("todoDueHint"),
        href: "/bookings?view=CONFIRMED",
        count: dueToday.length,
      },
      {
        id: "rejected",
        tone: "destructive" as const,
        icon: <UndoIcon />,
        title: t("todoRejected"),
        detail: rejected.map((tour) => tour.code ?? tour.title).join(", "),
        href: rejected[0] ? `/tours/${rejected[0].slug}` : "/tours",
        count: rejected.length,
      },
      {
        id: "noGroup",
        tone: "info" as const,
        icon: <UsersRoundIcon />,
        title: t("todoNoGroup"),
        detail: noGroup
          .slice(0, 3)
          .map((item) => `${formatDate(item.departDate).slice(0, 5)} ${item.tour.code ?? ""}`)
          .join(" · "),
        href: noGroup[0] ? `/tours/${noGroup[0].tour.slug}/departures` : "/tours",
        count: noGroup.length,
      },
      {
        id: "thin",
        tone: "muted" as const,
        icon: <AlertTriangleIcon />,
        title: t("todoThin"),
        detail: thin
          .slice(0, 3)
          .map((item) => `${formatDate(item.departDate).slice(0, 5)} ${item.tour.code ?? ""}`)
          .join(" · "),
        href: thin[0] ? `/tours/${thin[0].tour.slug}/departures` : "/tours",
        count: thin.length,
      },
    ] satisfies Todo[]
  ).filter((item) => item.count > 0);

  const perTour = (tours.data ?? [])
    .map((tour) => {
      const mine = current.rows.filter((item) => item.tourId === tour.id);
      const theirs = previous.rows.filter((item) => item.tourId === tour.id);
      const won = mine.filter((item) => WON_BOOKINGS.includes(item.status));
      const decided = mine.filter((item) => item.status !== "PENDING" && item.status !== "CONFIRMED").length;
      const revenue = won.reduce((sum, item) => sum + bookingTotal(item), 0);
      const prevRevenue = theirs
        .filter((item) => WON_BOOKINGS.includes(item.status))
        .reduce((sum, item) => sum + bookingTotal(item), 0);
      return {
        tour,
        revenue,
        change: percentChange(revenue, prevRevenue),
        guests: won.reduce((sum, item) => sum + bookingGuests(item), 0),
        requests: mine.length,
        rate: decided ? won.length / decided : null,
        fill: fillOf(next30.filter((item) => item.tour.id === tour.id && item.status === "OPEN")).rate,
      };
    })
    .filter((row) => row.requests > 0 || row.tour.status === "PUBLISHED")
    .sort((a, b) => b.revenue - a.revenue);

  const percent = (value: number | null) => (value === null ? "—" : `${Math.round(value * 100)}%`);
  const rateDelta =
    current.rate !== null && previous.rate !== null ? Math.round((current.rate - previous.rate) * 100) : null;
  const vsLabel = t("vsPrevious");
  const formatMetric = (value: number) =>
    metric === "revenue"
      ? money(value)
      : metric === "guests"
        ? t("guestsValue", { count: value })
        : t("requestsValue", { count: value });

  const exportReport = () =>
    downloadXlsx(`tong-quan-tour-${today}`, [
      [t("exportTitle", { from: formatDate(bounds.first), to: formatDate(bounds.last) })],
      [],
      [t("tour"), t("revenue"), t("change"), t("guests"), t("requests"), t("winRate"), t("fill30")],
      ...perTour.map((row) => [
        row.tour.title,
        row.revenue,
        row.change === null ? "" : `${row.change}%`,
        row.guests,
        row.requests,
        percent(row.rate),
        percent(row.fill),
      ]),
    ]);

  if (tours.isPending || (!demo && bookingsQuery.isPending)) return <LoadingState label={t("loading")} />;

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("range", {
          from: formatDate(bounds.first),
          to: formatDate(bounds.last),
          prevFrom: formatDate(before.first),
          prevTo: formatDate(before.last),
        })}
        actions={
          <>
            <SegmentedControl
              label={t("rangeLabel")}
              value={String(range)}
              onValueChange={(value) => setRange(Number(value) as DashboardRange)}
              options={DASHBOARD_RANGES.map((days) => ({ value: String(days), label: t("days", { count: days }) }))}
            />
            <Button variant="outline" disabled={demo} onClick={exportReport}>
              <DownloadIcon aria-hidden="true" />
              {t("export")}
            </Button>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label={t("revenue")}
          value={money(current.revenue)}
          delta={<Delta value={percentChange(current.revenue, previous.revenue)} label={vsLabel} />}
          hint={t("revenueHint", { count: current.won })}
          spark={sparks.revenue}
        />
        <Kpi
          label={t("guests")}
          value={current.guests}
          delta={<Delta value={percentChange(current.guests, previous.guests)} label={vsLabel} />}
          hint={t("guestsHint", { count: current.requests })}
          spark={sparks.guests}
        />
        <Kpi
          label={t("winRate")}
          value={percent(current.rate)}
          delta={<Delta value={rateDelta} unit={t("points")} label={vsLabel} />}
          hint={t("winRateHint")}
          spark={rateSpark}
        />
        <Kpi
          label={t("fill30")}
          value={departures.isPending ? "…" : percent(fill.rate)}
          delta={null}
          hint={
            departures.isPending
              ? t("loadingDepartures")
              : t("fillHint", { held: fill.held, capacity: fill.capacity, count: next30.length })
          }
          footer={
            departures.isPending ? null : (
              <ProgressBar
                value={fill.held}
                max={fill.capacity}
                label={t("fill30")}
                valueText={`${fill.held}/${fill.capacity}`}
              />
            )
          }
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader
            title={t("chartTitle")}
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <SegmentedControl
                  label={t("metricLabel")}
                  value={metric}
                  onValueChange={setMetric}
                  options={DASHBOARD_METRICS.map((item) => ({ value: item, label: t(`metric.${item}`) }))}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  aria-pressed={showTable}
                  onClick={() => setShowTable((value) => !value)}
                >
                  {showTable ? t("showChart") : t("showTable")}
                </Button>
              </div>
            }
          />
          <DashboardChart
            buckets={series}
            showTable={showTable}
            format={formatMetric}
            formatAxis={(value) => (metric === "revenue" ? compact.format(value) : String(Math.round(value)))}
          />
        </Panel>
        <Panel>
          <PanelHeader title={t("todoTitle")} count={todos.length} />
          {todos.length ? (
            <ItemList>
              {todos.map((item) => (
                <ItemRow
                  key={item.id}
                  href={demo ? undefined : item.href}
                  media={<ToneIcon tone={item.tone}>{item.icon}</ToneIcon>}
                  title={item.title}
                  detail={item.detail}
                  trailing={
                    <Badge variant={item.tone === "destructive" ? "destructive" : "neutral"}>{item.count}</Badge>
                  }
                />
              ))}
            </ItemList>
          ) : (
            <p className="px-4.5 py-4 text-muted-foreground">{t("todoEmpty")}</p>
          )}
        </Panel>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Panel>
          <PanelHeader title={t("funnelTitle")} description={t("funnelHint")} />
          <ol className="flex flex-col gap-3 px-4.5 py-4">
            {steps.steps.map((step, index) => {
              const first = steps.steps[0].count;
              const prior = index ? steps.steps[index - 1].count : null;
              return (
                <li key={step.id} className="flex flex-col gap-1">
                  <div className="flex justify-between gap-3 text-sm">
                    <span>{t(`funnel.${step.id}`)}</span>
                    <span className="tabular-nums">
                      <span className="font-semibold">{step.count}</span>
                      {prior ? (
                        <span className="text-muted-foreground">
                          {" "}
                          · {t("fromPrevious", { percent: Math.round((step.count / prior) * 100) })}
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <ProgressBar
                    value={step.count}
                    max={Math.max(1, first)}
                    label={t(`funnel.${step.id}`)}
                    valueText={String(step.count)}
                  />
                </li>
              );
            })}
          </ol>
          <p className="border-t px-4.5 py-3 text-[13px] text-muted-foreground">
            {t("funnelLost", { cancelled: steps.cancelled, expired: steps.expired })}
          </p>
        </Panel>
        <Panel>
          <PanelHeader title={t("perTourTitle")} />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("tour")}</TableHead>
                <TableHead className="text-right">{t("revenue")}</TableHead>
                <TableHead className="text-right">{t("guests")}</TableHead>
                <TableHead className="text-right">{t("requests")}</TableHead>
                <TableHead className="text-right">{t("winRate")}</TableHead>
                <TableHead className="text-right">{t("fill30")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {perTour.map((row) => (
                <TableRow key={row.tour.id}>
                  <TableCell className="min-w-40">
                    {demo ? (
                      row.tour.title
                    ) : (
                      <TextLink href={`/tours/${row.tour.slug}`} className="line-clamp-2">
                        {row.tour.title}
                      </TextLink>
                    )}
                    <span className="block text-[13px] text-muted-foreground">{row.tour.code}</span>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap tabular-nums">
                    <span className="block">{money(row.revenue)}</span>
                    {row.change === null ? null : <Delta value={row.change} label={vsLabel} />}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{row.guests}</TableCell>
                  <TableCell className="text-right tabular-nums">{row.requests}</TableCell>
                  <TableCell className="text-right tabular-nums">{percent(row.rate)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {departures.isPending ? "…" : percent(row.fill)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </div>
      <Panel>
        <PanelHeader
          title={t("upcomingTitle")}
          count={next30.length}
          actions={
            <Button asChild variant="ghost" size="sm">
              <Link href="/tours">{t("allTours")}</Link>
            </Button>
          }
        />
        {next30.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("departDate")}</TableHead>
                <TableHead>{t("tour")}</TableHead>
                <TableHead>{t("held")}</TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead>{t("group")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {next30.slice(0, 10).map((item) => {
                const [held, capacity] = [item.seatsHeld ?? 0, item.capacity ?? 0];
                const state = departureState(item, today);
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium whitespace-nowrap tabular-nums">
                      {formatDate(item.departDate)}
                    </TableCell>
                    <TableCell>
                      {demo ? (
                        item.tour.title
                      ) : (
                        <TextLink href={`/tours/${item.tour.slug}/departures`} className="line-clamp-1">
                          {item.tour.title}
                        </TextLink>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex min-w-28 flex-col gap-1">
                        <span className="text-[13px] tabular-nums">
                          {held}/{capacity}
                        </span>
                        <ProgressBar
                          value={held}
                          max={capacity}
                          label={t("held")}
                          valueText={`${held}/${capacity}`}
                          tone={held >= capacity * 0.9 ? "warning" : "primary"}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={state === "open" ? "default" : state === "low" ? "warning" : "neutral"}>
                        {tState(state)}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {item.eventCode ? (
                        <TextLink href={`/events/${item.eventCode}`}>{item.eventCode}</TextLink>
                      ) : (
                        <span className="text-muted-foreground">{t("noGroup")}</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <p className="px-4.5 py-4 text-muted-foreground">
            <CalendarClockIcon aria-hidden="true" className="mr-1.5 inline size-4" />
            {t("upcomingEmpty")}
          </p>
        )}
      </Panel>
    </>
  );
}

/** Overview for a company that sells tours; anyone else sees `fallback`. */
export function TourDashboardPage({ fallback }: { fallback: ReactNode }) {
  const t = useTranslations("tourDashboard");
  const { user } = useCurrentUser();
  const canRead = usePermission("tour:read");
  const canSell = usePermission("booking:manage");
  const tours = useCompanyToursQuery();
  const [demo, setDemo] = useState(false);
  const company = useCompanyQuery();
  const manage = usePermission("tour:manage");
  const create = useTranslations("tours");
  const isCompany = user?.accountType === "org" && canRead && canSell;
  if (!isCompany) return fallback;
  if (tours.isPending) return <LoadingState label={t("loading")} />;
  if (tours.error) return fallback;
  if (!tours.data.length) {
    if (!manage || !isVerified(company.data?.verifyStatus)) return fallback;
    return demo ? (
      <>
        <Callout
          title={t("sample")}
          action={
            <Button variant="outline" onClick={() => setDemo(false)}>
              {t("exitSample")}
            </Button>
          }
        >
          {t("sampleNote")}
        </Callout>
        <TourDashboard demo />
      </>
    ) : (
      <>
        <PageHeader title={t("title")} />
        <Panel>
          <EmptyState
            title={t("empty")}
            description={t("emptyHint")}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button asChild>
                  <Link href="/tours/new">{create("create")}</Link>
                </Button>
                <Button variant="outline" onClick={() => setDemo(true)}>
                  {t("sample")}
                </Button>
              </div>
            }
          />
        </Panel>
      </>
    );
  }
  return <TourDashboard />;
}
