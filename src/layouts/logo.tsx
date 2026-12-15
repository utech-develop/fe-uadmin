import { siteConfig } from "@/shared/config/site";
import { cn } from "@/shared/utils/cn";

/** Calendar with a check mark, from the prototype. Replace the paths when the final logo arrives. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md bg-primary", className)}>
      <svg aria-hidden="true" viewBox="10 8 80 80" className="size-5">
        <rect x="16" y="22" width="68" height="62" rx="13" className="fill-card" />
        <path d="M16 35a13 13 0 0 1 13-13h42a13 13 0 0 1 13 13v4H16z" className="fill-foreground" />
        <rect x="29" y="12" width="11" height="21" rx="5.5" className="fill-foreground" />
        <rect x="60" y="12" width="11" height="21" rx="5.5" className="fill-foreground" />
        <polyline
          points="33,61 45,72 67,50"
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-primary"
        />
      </svg>
    </span>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {compact ? null : <b className="text-[17px] font-semibold">{siteConfig.shortName}</b>}
    </span>
  );
}
