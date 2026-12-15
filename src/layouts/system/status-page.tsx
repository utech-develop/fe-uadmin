import type { ReactNode } from "react";

type StatusPageProps = { code: string; title: string; description: string; actions: ReactNode };

/** Shared look of 403, 404 and 500 pages. */
export function StatusPage({ code, title, description, actions }: StatusPageProps) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-5xl font-semibold text-primary">{code}</p>
      <h1 className="mt-4 text-[22px] font-semibold">{title}</h1>
      <p className="mt-2 text-muted-foreground">{description}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">{actions}</div>
    </div>
  );
}
