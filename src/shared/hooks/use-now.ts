"use client";

import { useEffect, useState } from "react";

/** Current time that moves on by itself, so "Đang diễn ra" and "còn 3 ngày" do not go stale on an open screen. */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}
