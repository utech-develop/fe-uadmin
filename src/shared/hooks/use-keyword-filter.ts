"use client";

import { useEffect, useEffectEvent, useState } from "react";

import { useDebouncedValue } from "./use-debounced-value";

/** Search box text that reaches the URL after a short pause. Spread the result on `SearchInput`. */
export function useKeywordFilter(applied: string, apply: (keyword: string) => void) {
  const [text, setText] = useState(applied);
  const settled = useDebouncedValue(text, 250);
  const onSettled = useEffectEvent((value: string) => {
    if (value !== applied) apply(value);
  });
  useEffect(() => onSettled(settled), [settled]);
  return {
    value: text,
    onChange: (event: { target: { value: string } }) => setText(event.target.value),
    clear: () => setText(""),
  };
}
