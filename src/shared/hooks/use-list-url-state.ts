"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import type { ListParams, SortState } from "@/shared/api/types";
import { usePathname, useRouter } from "@/shared/i18n/navigation";

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

type FilterValue = string | string[] | undefined;

type Options<TFilters extends Record<string, FilterValue>> = {
  /** Filter keys kept in the URL, with their empty value. */
  filterDefaults: TFilters;
  defaultSize?: number;
  defaultSort?: SortState;
  /** Fields the backend can sort by; anything else in the URL is ignored. */
  sortableFields: readonly string[];
};

function positiveInt(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Page, size, sort and filters of a server-side list, stored in the URL
 * (`?page=2&size=20&sort=createdAt.desc&status=pending`) so a link can be
 * shared and a reload keeps the view.
 */
export function useListUrlState<TFilters extends Record<string, FilterValue>>(options: Options<TFilters>) {
  const { filterDefaults, defaultSize = PAGE_SIZE_OPTIONS[0], defaultSort, sortableFields } = options;
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const params = useMemo<ListParams<TFilters>>(() => {
    const size = positiveInt(searchParams.get("size"), defaultSize);
    const [field, direction] = (searchParams.get("sort") ?? "").split(".");
    const sort =
      field && sortableFields.includes(field) && (direction === "asc" || direction === "desc")
        ? { field, direction: direction as SortState["direction"] }
        : defaultSort;

    const filters = { ...filterDefaults };
    for (const key of Object.keys(filterDefaults) as Array<keyof TFilters & string>) {
      const values = searchParams.getAll(key).filter(Boolean);
      if (!values.length) continue;
      filters[key] = (Array.isArray(filterDefaults[key]) ? values : values[0]) as TFilters[typeof key];
    }

    return {
      page: positiveInt(searchParams.get("page"), 1),
      size: (PAGE_SIZE_OPTIONS as readonly number[]).includes(size) ? size : defaultSize,
      sort,
      filters,
    };
  }, [searchParams, defaultSize, defaultSort, filterDefaults, sortableFields]);

  const update = useCallback(
    (next: ListParams<TFilters>) => {
      const search = new URLSearchParams();
      if (next.page > 1) search.set("page", String(next.page));
      if (next.size !== defaultSize) search.set("size", String(next.size));
      const isDefaultSort = next.sort?.field === defaultSort?.field && next.sort?.direction === defaultSort?.direction;
      if (next.sort && !isDefaultSort) search.set("sort", `${next.sort.field}.${next.sort.direction}`);
      for (const [key, value] of Object.entries(next.filters ?? {})) {
        for (const item of Array.isArray(value) ? value : [value]) {
          if (item) search.append(key, String(item));
        }
      }
      const query = search.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [router, pathname, defaultSize, defaultSort],
  );

  return {
    params,
    setPage: (page: number) => update({ ...params, page }),
    setSize: (size: number) => update({ ...params, size, page: 1 }),
    setSort: (sort: SortState | undefined) => update({ ...params, sort, page: 1 }),
    setFilters: (patch: Partial<TFilters>) =>
      update({ ...params, filters: { ...params.filters, ...patch } as TFilters, page: 1 }),
    resetFilters: () => update({ ...params, filters: filterDefaults, page: 1 }),
  };
}
