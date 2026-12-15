import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/** Titled group of the catalogue. */
export function Showcase({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex scroll-mt-20 flex-col gap-4">
      <h2 id={id} className="border-b pb-2 text-lg font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** One component with its import name, so it can be found in the code. */
export function Sample({ name, children, className }: { name: string; children: ReactNode; className?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <code className="text-xs text-muted-foreground">{name}</code>
      <div className={cn("flex min-w-0 flex-col gap-3", className)}>{children}</div>
    </div>
  );
}
