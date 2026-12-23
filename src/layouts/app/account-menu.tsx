"use client";

import { CreditCardIcon, FlagIcon, KeyRoundIcon, LanguagesIcon, LogOutIcon, UserRoundIcon } from "lucide-react";
import { signOut } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { Suspense } from "react";

import { canAccessPath } from "@/shared/auth/access";
import { LOGIN_PATH } from "@/shared/auth/paths";
import type { CurrentUser } from "@/shared/auth/types";
import { Link } from "@/shared/i18n/navigation";
import { localizePath, routing, type AppLocale } from "@/shared/i18n/routing";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

import { LOCALE_NAMES, useChangeLocale } from "../use-change-locale";

function LanguageItems() {
  const { locale, changeLocale } = useChangeLocale();
  return (
    <DropdownMenuRadioGroup value={locale} onValueChange={(next) => changeLocale(next as AppLocale)}>
      {routing.locales.map((item) => (
        <DropdownMenuRadioItem key={item} value={item} lang={item}>
          {LOCALE_NAMES[item]}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
}

export function AccountMenu({ user, locked }: { user: CurrentUser; locked: boolean }) {
  const nav = useTranslations("nav");
  const t = useTranslations("shell");
  const locale = useLocale();
  const detail = [user.organization?.name, user.orgRole ? t(`role_${user.orgRole}`) : null].filter(Boolean).join(" · ");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={t("account", { name: user.name })} className="rounded-full">
        <InitialsAvatar name={user.name} tone="accent" className="size-9 font-semibold" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
        <div className="flex items-start gap-3 px-2.5 py-2">
          <InitialsAvatar name={user.name} tone="accent" className="size-10 font-semibold" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{user.name}</p>
            {detail ? <p className="text-[13px] text-muted-foreground">{detail}</p> : null}
            <Badge variant={user.accountType === "admin" ? "info" : "default"} className="mt-1.5">
              {t(`accountType_${user.accountType}`)}
            </Badge>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/account/profile">
            <UserRoundIcon aria-hidden="true" />
            {t("accountProfile")}
          </Link>
        </DropdownMenuItem>
        {!locked && canAccessPath(user, "/organization/profile") ? (
          <DropdownMenuItem asChild>
            <Link href="/organization/profile">
              <FlagIcon aria-hidden="true" />
              {t("organizationProfile")}
            </Link>
          </DropdownMenuItem>
        ) : null}
        {!locked && canAccessPath(user, "/organization/billing") && (
          <DropdownMenuItem asChild>
            <Link href="/organization/billing">
              <CreditCardIcon aria-hidden="true" />
              {nav("billing")}
            </Link>
          </DropdownMenuItem>
        )}
        {user.canChangePassword && (
          <DropdownMenuItem asChild>
            <Link href="/account/change-password">
              <KeyRoundIcon aria-hidden="true" />
              {t("changePassword")}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <LanguagesIcon aria-hidden="true" />
            {t("language")}
            <span className="flex-1 text-right text-[13px] text-muted-foreground">{LOCALE_NAMES[locale]}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
              <Suspense>
                <LanguageItems />
              </Suspense>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOut({ callbackUrl: localizePath(LOGIN_PATH, locale) })}>
          <LogOutIcon aria-hidden="true" />
          {t("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
