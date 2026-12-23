/** Counters shown next to menu items. */
export type BadgeKey = "notifications" | "attendance" | "organizations" | "bookings" | "quotes";

export type ShellActivity = {
  id: string;
  kind: "sent" | "alert";
  title: string;
  meta: string;
  href: string;
};

export type LiveCheckIn = { title: string; present: number; expected: number; href: string };

/** Data for the frame around every page. Empty until it has loaded, and for whatever fails to load. */
export type ShellSummary = {
  badges: Partial<Record<BadgeKey, number>>;
  activities: ShellActivity[];
  /** The stop being checked in right now; hides the sidebar card when null. */
  liveCheckIn: LiveCheckIn | null;
};
