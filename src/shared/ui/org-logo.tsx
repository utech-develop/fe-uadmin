import Image from "next/image";

import { cn } from "@/shared/utils/cn";
import { initials } from "@/shared/utils/format";

/** Logo of an organisation, or its initials until one is uploaded. Accepts blob: previews. */
export function OrgLogo({
  name,
  src,
  size = "default",
  className,
}: {
  name: string;
  src?: string | null;
  size?: "sm" | "default";
  className?: string;
}) {
  const pixels = size === "sm" ? 56 : 88;
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden border bg-accent font-semibold text-accent-foreground",
        size === "sm" ? "size-14 rounded-md text-lg" : "size-22 rounded-lg text-[26px]",
        className,
      )}
    >
      {src ? (
        <Image src={src} alt="" width={pixels} height={pixels} unoptimized className="size-full object-cover" />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  );
}
