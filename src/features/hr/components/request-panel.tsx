"use client";

import { CheckIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import type { LeaveRequest } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { useEmployeesQuery, useLeaveRequestsQuery } from "@/shared/data/company";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { ReasonDialog } from "@/shared/ui/form/reason-dialog";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { Panel } from "@/shared/ui/panel";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusBadge } from "@/shared/ui/status-badge";
import { Toolbar, ToolbarActions } from "@/shared/ui/toolbar";
import { dayKey, formatDate, formatDateTime, formatTime } from "@/shared/utils/format";

import { useReviewRequest } from "../api/queries";
import { RequestDialog } from "./request-dialog";

function period({ fromAt, toAt }: LeaveRequest): string {
  if (!fromAt) return "";
  if (toAt && dayKey(fromAt) === dayKey(toAt)) {
    return `${formatDate(fromAt)}, ${formatTime(fromAt)} – ${formatTime(toAt)}`;
  }
  return [formatDateTime(fromAt), formatDateTime(toAt)].filter(Boolean).join(" – ");
}

/** Leave, late, overtime and correction requests. `status` is "PENDING" or "all". */
export function RequestPanel({ status, onStatusChange }: { status: string; onStatusChange: (status: string) => void }) {
  const t = useTranslations("attendance");
  const kindLabel = useEnumLabel("leaveKind");
  const canManage = usePermission("attendance:manage");
  const query = useLeaveRequestsQuery();
  const employees = useEmployeesQuery();
  const review = useReviewRequest();
  const [rejecting, setRejecting] = useState<LeaveRequest | null>(null);
  const nameOf = (item: LeaveRequest | null) =>
    employees.data?.find((person) => person.id === item?.employeeId)?.fullName ?? t("unknownEmployee");

  const all = [...(query.data ?? [])].sort((a, b) => (b.fromAt ?? "").localeCompare(a.fromAt ?? ""));
  const pending = all.filter((item) => item.status === "PENDING");
  const shown = status === "all" ? all : pending;
  return (
    <>
      <Toolbar>
        <SegmentedControl
          label={t("requestStatus")}
          value={status === "all" ? "all" : "PENDING"}
          onValueChange={onStatusChange}
          options={[
            { value: "PENDING", label: t("pending"), count: pending.length },
            { value: "all", label: t("allRequests"), count: all.length },
          ]}
        />
        {canManage ? (
          <ToolbarActions>
            <RequestDialog />
          </ToolbarActions>
        ) : null}
      </Toolbar>
      <Panel>
        <QueryState query={query} rows={4}>
          {() =>
            shown.length ? (
              <ItemList>
                {shown.map((item) => {
                  const name = nameOf(item);
                  return (
                    <ItemRow
                      key={item.id}
                      media={<InitialsAvatar name={name} />}
                      title={`${name} · ${kindLabel(item.kind)}`}
                      detail={
                        <>
                          <span className="block">{period(item)}</span>
                          {item.reason ? <span className="block text-foreground-soft">{item.reason}</span> : null}
                          {item.approveNote ? (
                            <span className="block">{t("reviewNote", { note: item.approveNote })}</span>
                          ) : null}
                        </>
                      }
                      trailing={
                        item.status === "PENDING" && canManage ? (
                          <span className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={review.variables?.id === item.id}
                              aria-label={t("rejectFor", { name })}
                              onClick={() => setRejecting(item)}
                            >
                              <XIcon aria-hidden="true" />
                              {t("reject")}
                            </Button>
                            <Button
                              size="sm"
                              disabled={review.variables?.id === item.id}
                              aria-label={t("approveFor", { name })}
                              onClick={() =>
                                void review
                                  .run({ id: item.id, approved: true, note: "" }, t("approved", { name }))
                                  .catch(() => undefined)
                              }
                            >
                              <CheckIcon aria-hidden="true" />
                              {t("approve")}
                            </Button>
                          </span>
                        ) : (
                          <StatusBadge name="reviewStatus" value={item.status} />
                        )
                      }
                    />
                  );
                })}
              </ItemList>
            ) : (
              <EmptyState
                title={status === "all" ? t("noRequests") : t("noPending")}
                description={t("noRequestsHint")}
              />
            )
          }
        </QueryState>
      </Panel>
      <ReasonDialog
        open={rejecting !== null}
        onOpenChange={(open) => !open && setRejecting(null)}
        title={t("rejectTitle", { name: nameOf(rejecting) })}
        description={rejecting ? `${kindLabel(rejecting.kind)} · ${period(rejecting)}` : undefined}
        label={t("rejectReason")}
        submitLabel={t("reject")}
        isPending={review.isPending}
        onSubmit={async (note) => {
          if (!rejecting) return;
          await review.run({ id: rejecting.id, approved: false, note }, t("rejected", { name: nameOf(rejecting) }));
        }}
      />
    </>
  );
}
