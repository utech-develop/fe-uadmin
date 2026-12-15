import "server-only";

import { cache } from "react";

import { MOCK_ACTIVITIES, MOCK_BADGES, MOCK_LIVE_CHECK_IN } from "@/mock-data/shell";
import type { CurrentUser } from "@/shared/auth/types";

import type { ShellSummary } from "./types";

/**
 * Reads sample data until the backend has an endpoint for it; keep the
 * signature then. Cached per request: the shell and section layouts share it.
 */
export const getShellSummary = cache(async (user: CurrentUser): Promise<ShellSummary> => {
  switch (user.accountType) {
    case "admin":
      return { badges: { organizations: MOCK_BADGES.organizations }, activities: [], liveCheckIn: null };
    case "org":
      return {
        badges: { notifications: MOCK_BADGES.notifications, attendance: MOCK_BADGES.attendance },
        activities: MOCK_ACTIVITIES.org,
        liveCheckIn: MOCK_LIVE_CHECK_IN,
      };
    case "personal":
      return { badges: {}, activities: MOCK_ACTIVITIES.personal, liveCheckIn: null };
  }
});
