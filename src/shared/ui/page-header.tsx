import type { ReactNode } from "react";

import { Breadcrumb, type BreadcrumbItem } from "@/shared/ui/breadcrumb";
import { cn } from "@/shared/utils/cn";

type PageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  breadcrumb?: BreadcrumbItem[];
  /** Logo or avatar left of the title, on detail pages. */
  media?: ReactNode;
  /** Status badges next to the title. */
  badges?: ReactNode;
  /** Buttons on the right; they wrap under the title on small screens. */
  actions?: ReactNode;
  className?: string;
};

/** Top of every page: the only `h1`. */
export function PageHeader({ title, description, breadcrumb, media, badges, actions, className }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {breadcrumb ? <Breadcrumb items={breadcrumb} /> : null}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-center gap-3.5">
          {media}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h1 className="text-[22px] leading-tight font-semibold">{title}</h1>
              {badges}
            </div>
            {description ? <div className="mt-1 text-[13px] text-muted-foreground">{description}</div> : null}
          </div>
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}
