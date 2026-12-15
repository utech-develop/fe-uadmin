import type messages from "@/locales/vi.json";

import type { routing } from "./routing";

// Type-checks message keys and locales in `useTranslations` / `getTranslations`.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
