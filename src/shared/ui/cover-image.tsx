"use client";

import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { cn } from "@/shared/utils/cn";

/** Photo stored as a link: tour, article. Shows a quiet frame while there is none or the link is broken. */
export function CoverImage({
  src,
  alt,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
}) {
  const [broken, setBroken] = useState<string | null>(null);
  const usable = src && /^https:\/\//.test(src) && broken !== src;
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-md border bg-accent text-accent-foreground/60",
        className,
      )}
    >
      {usable ? (
        <Image src={src} alt={alt} fill unoptimized className="object-cover" onError={() => setBroken(src)} />
      ) : (
        <ImageIcon aria-hidden="true" strokeWidth={1.5} className="size-6" />
      )}
    </span>
  );
}
