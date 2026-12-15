"use client";

import { InfoIcon, MoreHorizontalIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/shared/ui/button";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { LinkTabs } from "@/shared/ui/link-tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Stepper } from "@/shared/ui/stepper";
import { Toolbar, ToolbarActions } from "@/shared/ui/toolbar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

import { STEPS } from "../data/samples";
import { Sample, Showcase } from "./showcase";

const FILTERS = ["Tất cả", "Đang diễn ra", "Sắp tới", "Đã kết thúc"];

export function InteractionSection() {
  const [view, setView] = useState("all");
  const [filter, setFilter] = useState(FILTERS[0]);
  const [step, setStep] = useState(1);

  return (
    <Showcase id="interaction" title="Điều hướng và tương tác">
      <Sample name="LinkTabs">
        <LinkTabs
          label="Trang mẫu"
          tabs={[
            { href: "/ui-kit", label: "Component" },
            { href: "/hr/attendance", label: "Chấm công", count: 2 },
            { href: "/events", label: "Sự kiện" },
          ]}
        />
      </Sample>
      <Sample name="Toolbar, SearchInput, SegmentedControl, ChipGroup">
        <Toolbar>
          <SearchInput label="Tìm người tham gia" placeholder="Tên hoặc số điện thoại" className="max-w-70" />
          <SegmentedControl
            label="Trạng thái điểm danh"
            value={view}
            onValueChange={setView}
            options={[
              { value: "all", label: "Tất cả", count: 84 },
              { value: "present", label: "Có mặt", count: 71 },
              { value: "absent", label: "Chưa", count: 13 },
            ]}
          />
          <ToolbarActions>
            <Button variant="outline">Xuất Excel</Button>
          </ToolbarActions>
        </Toolbar>
        <ChipGroup label="Lọc sự kiện">
          {FILTERS.map((item) => (
            <Chip key={item} selected={item === filter} onClick={() => setFilter(item)}>
              {item}
            </Chip>
          ))}
        </ChipGroup>
      </Sample>
      <Sample name="Stepper">
        <Stepper label="Các bước tạo sự kiện" steps={STEPS} current={step} onStepClick={setStep} />
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>
            Quay lại
          </Button>
          <Button size="sm" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>
            Tiếp tục
          </Button>
        </div>
      </Sample>
      <Sample
        name="Dialog, ConfirmDialog, DropdownMenu, Popover, Tooltip, toast"
        className="flex-row flex-wrap items-center"
      >
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Mở hộp thoại</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Gửi thông báo</DialogTitle>
              <DialogDescription>Tin sẽ gửi tới 13 người chưa điểm danh.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <p>Phần giữa tự cuộn khi nội dung dài hơn màn hình.</p>
            </DialogBody>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Huỷ</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button>Gửi</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <ConfirmDialog
          trigger={<Button variant="destructive">Khoá tài khoản</Button>}
          title="Khoá tài khoản này?"
          description="Người dùng bị đăng xuất và không vào được cho tới khi được mở khoá."
          confirmLabel="Khoá tài khoản"
          destructive
          onConfirm={() => void toast.success("Đã khoá (chỉ là mẫu).")}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Thao tác khác">
              <MoreHorizontalIcon aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem>Nhân bản</DropdownMenuItem>
            <DropdownMenuItem>Tải danh sách</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">Xoá</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Mở popover</Button>
          </PopoverTrigger>
          <PopoverContent aria-label="Ghi chú">Nội dung ngắn gắn với nút bấm.</PopoverContent>
        </Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Giải thích">
              <InfoIcon aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Chỉ để giải thích thêm, không chứa thông tin bắt buộc.</TooltipContent>
        </Tooltip>
        <Button variant="outline" onClick={() => toast.success("Đã lưu thay đổi.")}>
          Hiện toast
        </Button>
      </Sample>
    </Showcase>
  );
}
