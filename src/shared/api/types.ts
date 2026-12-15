export type SortDirection = "asc" | "desc";

export type SortState = {
  field: string;
  direction: SortDirection;
};

/** List query as the UI sees it. Pages are 1-based. */
export type ListParams<TFilters extends Record<string, unknown> = Record<string, unknown>> = {
  page: number;
  size: number;
  sort?: SortState;
  filters?: TFilters;
};

export type Page<T> = {
  items: T[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
};
