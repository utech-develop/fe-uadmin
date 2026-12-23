"use client";

import { useState } from "react";
import { toast } from "sonner";

import { useNow } from "@/shared/hooks/use-now";
import { Button } from "@/shared/ui/button";
import { CoverImage } from "@/shared/ui/cover-image";
import { EventTimingBadge } from "@/shared/ui/event-timing-badge";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { Field, FieldLabel } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { ImportDialog } from "@/shared/ui/form/import-dialog";
import { ReasonDialog } from "@/shared/ui/form/reason-dialog";
import { Input } from "@/shared/ui/input";
import { StatusBadge } from "@/shared/ui/status-badge";

import { Sample, Showcase } from "./showcase";

const NOTHING_YET = { data: undefined, error: null, refetch: () => undefined };
const FAILED = { data: undefined, error: new Error("sample"), refetch: () => void toast.info("Thử lại (mẫu).") };

/** Pieces of a create, import, approve or reject flow. */
export function WorkflowSection() {
  const [form, setForm] = useState(false);
  const [reason, setReason] = useState(false);
  const now = useNow();
  return (
    <Showcase id="workflow" title="Luồng thao tác">
      <Sample name="FormDialog, ReasonDialog, ImportDialog" className="flex-row flex-wrap items-center">
        <FormDialog
          open={form}
          onOpenChange={setForm}
          trigger={<Button variant="outline">Thêm phòng ban</Button>}
          title="Thêm phòng ban"
          submitLabel="Thêm"
          isPending={false}
          onSubmit={(event) => {
            event.preventDefault();
            setForm(false);
            toast.success("Đã thêm (chỉ là mẫu).");
          }}
        >
          <Field>
            <FieldLabel htmlFor="kit-department">Tên phòng ban</FieldLabel>
            <Input id="kit-department" />
          </Field>
        </FormDialog>
        <ReasonDialog
          open={reason}
          onOpenChange={setReason}
          trigger={<Button variant="outline">Từ chối đơn</Button>}
          title="Từ chối đơn này?"
          label="Lý do"
          submitLabel="Từ chối"
          isPending={false}
          onSubmit={async (text) => toast.success(`Lý do: ${text}`)}
        />
        <ImportDialog<string>
          trigger={<Button variant="outline">Nhập Excel</Button>}
          title="Nhập danh sách"
          description="Tệp được đọc trên máy, chỉ gửi những dòng hợp lệ."
          limits="Excel .xlsx, cột đầu tiên là họ tên."
          template={{ name: "mau.xlsx", rows: [["Họ tên"], ["Nguyễn Văn An"]] }}
          check={(rows) =>
            rows.slice(1).map(([name = ""], index) => {
              const row = { row: index + 2, name };
              return name ? { ...row, value: name } : { ...row, problem: "Thiếu họ tên" };
            })
          }
          onImport={async (names) => {
            toast.success(`Đã nhập ${names.length} người (chỉ là mẫu).`);
            return [];
          }}
        />
      </Sample>
      <Sample name="StatusBadge" className="flex-row flex-wrap items-center">
        <StatusBadge name="taskStatus" value="TODO" />
        <StatusBadge name="taskStatus" value="DOING" />
        <StatusBadge name="taskStatus" value="DONE" />
        <StatusBadge name="bookingStatus" value="CONFIRMED" />
      </Sample>
      <Sample name="EventTimingBadge" className="flex-row flex-wrap items-center">
        {[-3, 0, 1, 5].map((days) => {
          const at = (offset: number) => new Date(now + (days * 24 + offset) * 3_600_000).toISOString();
          return <EventTimingBadge key={days} event={{ status: "ACTIVE", startAt: at(-1), endAt: at(1) }} now={now} />;
        })}
      </Sample>
      <Sample name="QueryState: đang tải, lỗi">
        <QueryState query={NOTHING_YET} rows={2}>
          {() => null}
        </QueryState>
        <QueryState query={FAILED}>{() => null}</QueryState>
      </Sample>
      <Sample name="CoverImage: khi chưa có ảnh">
        <CoverImage src={null} alt="" className="h-20 w-32" />
      </Sample>
    </Showcase>
  );
}
