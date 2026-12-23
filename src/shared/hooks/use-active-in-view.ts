"use client";

import { useEffect, useRef } from "react";

/** Scrolls a sideways-scrolling row, and only that row, until its active item shows. `key` changes with the item and the widths. */
export function useActiveInView<T extends HTMLElement>(key: string, selector: string) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const row = ref.current;
    const active = row?.querySelector<HTMLElement>(selector);
    if (!row || !active) return;
    const [outer, inner] = [row.getBoundingClientRect(), active.getBoundingClientRect()];
    if (inner.left >= outer.left && inner.right <= outer.right) return;
    row.scrollLeft += inner.left - outer.left - (outer.width - inner.width) / 2;
  }, [key, selector]);
  return ref;
}
