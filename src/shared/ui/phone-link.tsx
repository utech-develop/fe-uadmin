import { PhoneIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/ui/button";
import { maskPhone } from "@/shared/utils/format";

/** Call button. The number is shown masked; pass `reveal` only where the user may see it. */
export function PhoneLink({ phone, name, reveal = false }: { phone: string; name: string; reveal?: boolean }) {
  const t = useTranslations("ui");
  return (
    <Button asChild variant="outline" size="sm">
      <a href={`tel:${phone.replace(/\s+/g, "")}`} aria-label={t("call", { name })}>
        <PhoneIcon aria-hidden="true" />
        <span className="tabular-nums">{reveal ? phone : maskPhone(phone)}</span>
      </a>
    </Button>
  );
}
