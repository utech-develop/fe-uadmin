"use client";

import { SendIcon, TriangleAlertIcon, UsersIcon } from "lucide-react";
import { useState } from "react";

import type { SortState } from "@/shared/api/types";
import { Link } from "@/shared/i18n/navigation";
import { Person } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { DescriptionList } from "@/shared/ui/description-list";
import { EmptyState, ErrorState, LoadingState } from "@/shared/ui/feedback/states";
import { ItemList, ItemRow, ToneIcon } from "@/shared/ui/item-list";
import { Itinerary } from "@/shared/ui/itinerary";
import { LoadMore } from "@/shared/ui/load-more";
import { PageColumns } from "@/shared/ui/page-columns";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { ProgressBar } from "@/shared/ui/progress-bar";
import { QrCode } from "@/shared/ui/qr-code";
import { RouteProgress } from "@/shared/ui/route-progress";
import { StackedBar } from "@/shared/ui/stacked-bar";
import { StatGroup } from "@/shared/ui/stat-group";
import { maskPhone } from "@/shared/utils/format";

import { DAYS, DETAILS, EMPTY_PAGE, ROUTE, SEGMENTS, STAFF_PAGE, STATS, type SampleStaff } from "../data/samples";
import { Sample, Showcase } from "./showcase";

const STATUS = {
  active: { label: "Đang làm", variant: "default" },
  paused: { label: "Tạm nghỉ", variant: "neutral" },
  pending: { label: "Chờ duyệt", variant: "warning" },
} as const;

const COLUMNS: DataTableColumn<SampleStaff>[] = [
  {
    id: "name",
    header: "Nhân viên",
    sortField: "name",
    cell: (row) => (
      <Link href="/hr/staff" className="hover:underline">
        <Person name={row.name} />
      </Link>
    ),
  },
  { id: "phone", header: "Điện thoại", cell: (row) => <span className="tabular-nums">{maskPhone(row.phone)}</span> },
  { id: "role", header: "Vai trò", cell: (row) => row.role },
  {
    id: "status",
    header: "Trạng thái",
    cell: (row) => <Badge variant={STATUS[row.status].variant}>{STATUS[row.status].label}</Badge>,
  },
];

const noop = () => undefined;

export function DataSection() {
  const [sort, setSort] = useState<SortState | undefined>({ field: "name", direction: "asc" });
  const [shown, setShown] = useState(20);
  const table = {
    columns: COLUMNS,
    getRowId: (row: SampleStaff) => row.id,
    onPageChange: noop,
    onSizeChange: noop,
    emptyTitle: "Chưa có nhân viên nào",
    emptyDescription: "Thêm nhân viên để phân công vào sự kiện.",
  };
  return (
    <Showcase id="data" title="Hiển thị dữ liệu">
      <Sample name="StatGroup">
        <StatGroup stats={STATS} />
      </Sample>

      <Sample name="PageColumns, Panel, ItemList, DescriptionList, LoadMore">
        <PageColumns
          aside={
            <>
              <Panel>
                <PanelHeader title="Thông tin" />
                <PanelBody>
                  <DescriptionList items={DETAILS} />
                </PanelBody>
                <PanelFooter>
                  <Button variant="outline" size="sm">
                    Sửa
                  </Button>
                </PanelFooter>
              </Panel>
              <Panel>
                <PanelHeader title="Tiến độ" description="ProgressBar, StackedBar" />
                <PanelBody>
                  <ProgressBar value={71} max={84} label="Đã điểm danh" valueText="71 trên 84 người" />
                  <ProgressBar value={46} max={50} tone="warning" label="Hạn mức sự kiện" valueText="46 trên 50" />
                  <StackedBar label="Hạng mục chuẩn bị" segments={SEGMENTS} />
                </PanelBody>
              </Panel>
            </>
          }
        >
          <Panel accent>
            <PanelHeader
              title="Văn Miếu – Quốc Tử Giám"
              badges={<Badge variant="live">Đang điểm danh</Badge>}
              actions={<Button size="sm">Quét mã</Button>}
            />
            <PanelBody>
              <RouteProgress label="Lịch trình hôm nay" stops={ROUTE} />
            </PanelBody>
          </Panel>
          <Panel>
            <PanelHeader
              title="Việc cần làm"
              count={3}
              actions={
                <Button variant="ghost" size="sm">
                  Xem tất cả
                </Button>
              }
            />
            <ItemList>
              <ItemRow
                media={
                  <ToneIcon tone="warning">
                    <TriangleAlertIcon />
                  </ToneIcon>
                }
                title="2 người thiếu số CCCD"
                detail="Đà Lạt 3 ngày 2 đêm"
                trailing={
                  <Button variant="outline" size="sm">
                    Bổ sung
                  </Button>
                }
                href="/events"
              />
              <ItemRow
                media={
                  <ToneIcon tone="info">
                    <SendIcon />
                  </ToneIcon>
                }
                title="Nhắc lịch gửi lúc 13:30"
                detail="City tour Hà Nội"
                trailing={<Badge variant="info">Đã lên lịch</Badge>}
              />
              <ItemRow
                media={
                  <ToneIcon>
                    <UsersIcon />
                  </ToneIcon>
                }
                title="Đã nhập 120 người tham gia"
                detail="Hội nghị khách hàng 2026"
              />
            </ItemList>
            <LoadMore shown={shown} total={84} onLoadMore={() => setShown((value) => Math.min(value + 20, 84))} />
          </Panel>
        </PageColumns>
      </Sample>

      <Sample name="DataTable (rowHref, sort, phân trang)">
        <DataTable
          {...table}
          data={STAFF_PAGE}
          sort={sort}
          onSortChange={setSort}
          isLoading={false}
          rowHref={() => "/hr/staff"}
        />
      </Sample>
      <div className="grid gap-5 shell:grid-cols-2">
        <Sample name="DataTable isLoading">
          <DataTable {...table} data={undefined} onSortChange={noop} isLoading />
        </Sample>
        <Sample name="DataTable rỗng">
          <DataTable {...table} data={EMPTY_PAGE} onSortChange={noop} isLoading={false} />
        </Sample>
      </div>

      <Sample name="Itinerary">
        <Itinerary
          days={DAYS.map((day) => ({
            ...day,
            stops: ROUTE.map((stop) => ({
              id: stop.id,
              time: stop.time,
              title: stop.title,
              state: stop.state,
              minor: stop.minor,
              detail: stop.note ? `${stop.note} người có mặt` : undefined,
              trailing:
                stop.state === "now" ? (
                  <ProgressBar value={71} max={84} label={stop.title} valueText="71/84" />
                ) : undefined,
            })),
          }))}
        />
      </Sample>

      <Sample name="QrCode">
        <QrCode value="OVENOTE-DEMO-HN-2111" label="Mã QR mẫu của vé HN-2111" size={128} />
      </Sample>

      <Sample name="LoadingState, EmptyState, ErrorState" className="grid shell:grid-cols-3">
        <Panel>
          <LoadingState label="Đang tải…" />
        </Panel>
        <EmptyState boxed title="Chưa có sự kiện nào" action={<Button size="sm">Tạo sự kiện</Button>} />
        <Panel>
          <ErrorState
            title="Không tải được dữ liệu"
            description="Kiểm tra mạng rồi thử lại."
            retryLabel="Thử lại"
            onRetry={noop}
          />
        </Panel>
      </Sample>
    </Showcase>
  );
}
