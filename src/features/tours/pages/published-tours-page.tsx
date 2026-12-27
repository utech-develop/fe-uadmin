"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import type { TourSummary } from "@/shared/api/contract";
import { useCatalogueQuery } from "@/shared/data/tours";
import { useNow } from "@/shared/hooks/use-now";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { LoadMore } from "@/shared/ui/load-more";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { SearchInput } from "@/shared/ui/search-input";
import { StatusBadge } from "@/shared/ui/status-badge";
import { formatDate, matchesText } from "@/shared/utils/format";

const PAGE = 20;

/** Tours of every company on the portal. Companies publish by themselves, so there is nothing to approve here (ADR 0016). */
export function PublishedToursPage() {
  const t = useTranslations("publishedTours");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const now = useNow();
  const catalogue = useCatalogueQuery();
  const [keyword, setKeyword] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const found = (catalogue.data ?? []).filter((tour) => matchesText(keyword, tour.title, tour.departFrom));
  const hasLeft = (tour: TourSummary) => tour.nextDeparture !== null && Date.parse(tour.nextDeparture) < now;
  return (
    <>
      <PageHeader title={tPages("publishedTours.title")} description={tPages("publishedTours.description")} />
      <Panel>
        <PanelHeader title={t("published")} count={catalogue.data?.length} />
        <div className="border-b px-4.5 py-3">
          <SearchInput
            label={t("searchLabel")}
            placeholder={t("searchLabel")}
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value);
              setLimit(PAGE);
            }}
            className="sm:max-w-80"
          />
        </div>
        <QueryState query={catalogue} rows={4}>
          {() =>
            found.length ? (
              <>
                <ItemList>
                  {found.slice(0, limit).map((tour) => (
                    <ItemRow
                      key={tour.id}
                      title={tour.title}
                      detail={[
                        t("number", { id: tour.id }),
                        tour.categoryName,
                        tour.nextDeparture && !hasLeft(tour) && t("next", { date: formatDate(tour.nextDeparture) }),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      trailing={<StatusBadge name="tourStatus" value={tour.status} />}
                    />
                  ))}
                </ItemList>
                {found.length > limit ? (
                  <LoadMore shown={limit} total={found.length} onLoadMore={() => setLimit(limit + PAGE)} />
                ) : null}
              </>
            ) : (
              <EmptyState title={keyword ? tCommon("noMatch") : t("noPublished")} />
            )
          }
        </QueryState>
      </Panel>
    </>
  );
}
