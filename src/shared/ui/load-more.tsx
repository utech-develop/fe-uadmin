import { Loader2Icon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/utils/cn";

/** "Đang hiện 20 trên 84" with a button, for long lists inside a panel. Tables use `DataTablePagination`. */
export function LoadMore({
  shown,
  total,
  onLoadMore,
  isLoading = false,
  className,
}: {
  shown: number;
  total: number;
  onLoadMore: () => void;
  isLoading?: boolean;
  className?: string;
}) {
  const t = useTranslations("ui");
  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-3 border-t px-4.5 py-3", className)}>
      <span role="status" className="text-[13px] text-muted-foreground">
        {t("shownOf", { shown, total })}
      </span>
      {shown < total ? (
        <Button variant="outline" size="sm" onClick={onLoadMore} disabled={isLoading}>
          {isLoading ? <Loader2Icon aria-hidden="true" className="animate-spin" /> : null}
          {t("loadMore")}
        </Button>
      ) : null}
    </div>
  );
}
