import { getLocale } from "next-intl/server";
import { cookies } from "next/headers";
import type { ReactNode } from "react";

import { LOGIN_PATH } from "@/shared/auth/paths";
import { getCurrentUser } from "@/shared/auth/session.server";
import { SIDEBAR_COOKIE } from "@/shared/config/ui-cookies";
import { redirect } from "@/shared/i18n/navigation";

import { AppShell } from "./app-shell";

/** Loads what the frame needs on the server, then hands over to the client shell. */
export async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  // The proxy already sends guests to login; this covers a cookie that expires in between.
  if (!user) return redirect({ href: LOGIN_PATH, locale: await getLocale() });
  const store = await cookies();
  return (
    <AppShell user={user} defaultCollapsed={store.get(SIDEBAR_COOKIE)?.value === "collapsed"}>
      {children}
    </AppShell>
  );
}
