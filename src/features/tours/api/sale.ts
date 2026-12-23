import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import type { SaleOverview } from "@/shared/api/contract";
import { useAction } from "@/shared/hooks/use-action";
export function useSaleOverview() {
  const queryKey = ["sales", "me"] as const;
  const query = useQuery({ queryKey, queryFn: () => api.get<SaleOverview>("sales/me") });
  const join = useAction({
    mutationFn: (invite: string) => api.post("sales/me/join", { invite }),
    invalidate: [queryKey],
  });
  const approve = useAction({ mutationFn: () => api.post("sales/me/demo-approval"), invalidate: [queryKey] });
  return { query, join, approve };
}
