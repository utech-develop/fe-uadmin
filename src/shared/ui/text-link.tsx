import type { ComponentProps } from "react";

import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/utils/cn";

/**
 * Link inside running text or next to a heading: brand colour, underlined,
 * keeps the locale like every `Link` from `@/shared/i18n/navigation`.
 */
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn("text-accent-foreground underline underline-offset-2 hover:no-underline", className)}
      {...props}
    />
  );
}
