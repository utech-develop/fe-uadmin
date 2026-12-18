"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { Skeleton } from "@/shared/ui/skeleton";

import { ErrorState } from "./states";

type QueryLike<T> = {
  data: T | undefined;
  error: unknown;
  refetch: () => unknown;
};

/**
 * Loading, error and data of one query. Shows the data as long as there is
 * any, so a failed refresh does not wipe the screen.
 */
export function QueryState<T>({
  query,
  rows = 3,
  fallback,
  children,
}: {
  query: QueryLike<T>;
  /** Height of the skeleton, in list rows. */
  rows?: number;
  /** Replaces the skeleton. */
  fallback?: ReactNode;
  children: (data: T) => ReactNode;
}) {
  const t = useTranslations("table");
  const tCommon = useTranslations("common");
  const errorMessage = useApiErrorMessage();
  if (query.data !== undefined) return children(query.data);
  if (query.error) {
    return (
      <ErrorState
        title={t("loadError")}
        description={errorMessage(query.error)}
        retryLabel={t("retry")}
        onRetry={() => void query.refetch()}
      />
    );
  }
  return (
    fallback ?? (
      <div role="status" aria-label={tCommon("loading")} className="flex flex-col gap-3 p-4.5">
        {Array.from({ length: rows }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    )
  );
}
