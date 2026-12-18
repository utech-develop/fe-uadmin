import { Suspense } from "react";

import { EventParticipantsPage } from "@/features/events";

export default function Page() {
  return (
    <Suspense>
      <EventParticipantsPage />
    </Suspense>
  );
}
