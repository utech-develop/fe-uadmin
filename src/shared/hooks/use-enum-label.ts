"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";

import type messages from "@/locales/vi.json";

export type EnumName = keyof (typeof messages)["enums"];

/**
 * `useEnumLabel("eventKind")("TOUR")` → "Tour du lịch". The backend may send
 * a status its document does not list; that one is shown as it came.
 */
export function useEnumLabel(name: EnumName) {
  const t = useTranslations("enums");
  return useCallback(
    (value: string | null | undefined): string => {
      if (!value) return "";
      const key = `${name}.${value}` as Parameters<typeof t>[0];
      return t.has(key) ? t(key) : value;
    },
    [name, t],
  );
}
