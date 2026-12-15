import type { Page } from "./types";

/** One page of a full list. `page` is 1-based, like `ListParams`. */
export function paginate<T>(rows: readonly T[], page: number, size: number): Page<T> {
  const start = (page - 1) * size;
  return {
    items: rows.slice(start, start + size),
    page,
    size,
    total: rows.length,
    totalPages: Math.ceil(rows.length / size),
  };
}
