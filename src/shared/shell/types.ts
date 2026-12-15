/** Counters shown next to menu items. */
export type BadgeKey = "notifications" | "attendance" | "organizations";

export type ShellActivity = {
  id: string;
  kind: "checkin" | "sent" | "alert" | "people" | "ticket";
  title: string;
  meta: string;
};

export type LiveCheckIn = { title: string; present: number; expected: number };

/** Data for the frame around every page, loaded once per navigation in `(app)/layout.tsx`. */
export type ShellSummary = {
  badges: Partial<Record<BadgeKey, number>>;
  activities: ShellActivity[];
  /** The stop being checked in right now; hides the sidebar card when null. */
  liveCheckIn: LiveCheckIn | null;
};
