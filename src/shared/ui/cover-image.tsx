"use client";

import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { cn } from "@/shared/utils/cn";

/** Photo of a tour or an article: an https link, or a file read through this app. Shows a quiet frame while there is none or the link is broken. */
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
  const usable = src && /^(https:\/\/|\/api\/bff\/)/.test(src) && broken !== src;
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
