"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";

import { isApiError } from "@/shared/api/api-error";

const KNOWN_STATUSES = ["0", "400", "401", "403", "404", "409", "413", "422", "429", "500", "502", "503"] as const;
type KnownStatus = (typeof KNOWN_STATUSES)[number];

function isKnownStatus(status: string): status is KnownStatus {
  return (KNOWN_STATUSES as readonly string[]).includes(status);
}

/** Message to show for any thrown error: the backend's text, else a translated default. */
export function useApiErrorMessage() {
  const t = useTranslations("errors.http");
  return useCallback(
    (error: unknown): string => {
      if (isApiError(error)) {
        if (error.hasServerMessage) return error.message;
        const status = String(error.status);
        return isKnownStatus(status) ? t(status) : t("default");
      }
      return t("default");
    },
    [t],
  );
}
