import { DownloadIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { InitialsAvatar, Person } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { OrgLogo } from "@/shared/ui/org-logo";
import { PhoneLink } from "@/shared/ui/phone-link";
import { Skeleton } from "@/shared/ui/skeleton";
import { TextLink } from "@/shared/ui/text-link";

import { Sample, Showcase } from "./showcase";

const row = "flex-row flex-wrap items-center";

export function BasicsSection() {
  return (
    <Showcase id="basics" title="Cơ bản">
      <Sample name="Button" className={row}>
        <Button>
          <PlusIcon aria-hidden="true" /> Tạo sự kiện
        </Button>
        <Button variant="outline">
          <DownloadIcon aria-hidden="true" /> Xuất Excel
        </Button>
        <Button variant="secondary">Lưu nháp</Button>
        <Button variant="ghost">Xem tất cả</Button>
        <Button variant="destructive">
          <Trash2Icon aria-hidden="true" /> Xoá
        </Button>
        <Button variant="link">Chi tiết</Button>
        <Button disabled>Đang khoá</Button>
      </Sample>
      <Sample name='Button size="xs" | "sm" | "default" | "lg" | "icon-sm" | "icon"' className={row}>
        <Button size="xs">Rất nhỏ</Button>
        <Button size="sm">Nhỏ</Button>
        <Button>Mặc định</Button>
        <Button size="lg">Lớn</Button>
        <Button size="icon-sm" variant="outline" aria-label="Thêm">
          <PlusIcon aria-hidden="true" />
        </Button>
        <Button size="icon" variant="outline" aria-label="Thêm">
          <PlusIcon aria-hidden="true" />
        </Button>
      </Sample>
      <Sample name="Badge" className={row}>
        <Badge variant="live">Đang diễn ra</Badge>
        <Badge>Còn 7 ngày</Badge>
        <Badge variant="neutral">Đã kết thúc</Badge>
        <Badge variant="draft">Bản nháp</Badge>
        <Badge variant="warning">Chờ duyệt</Badge>
        <Badge variant="destructive">Đã khoá</Badge>
        <Badge variant="info">Đã lên lịch</Badge>
      </Sample>
      <Sample name="InitialsAvatar, Person, OrgLogo, PhoneLink, TextLink" className={`${row} gap-5`}>
        <InitialsAvatar name="Lê Minh Châu" tone="accent" />
        <Person name="Trần Thu Hà" detail="Hướng dẫn viên" />
        <OrgLogo name="Xanh Travel" />
        <OrgLogo name="Xanh Travel" size="sm" />
        <PhoneLink phone="0900000101" name="Trần Thu Hà" />
        <TextLink href="/events">Xem sự kiện</TextLink>
      </Sample>
      <Sample name="Callout" className="grid shell:grid-cols-2">
        <Callout title="Mời thêm người quản lý" action={<Button size="sm">Mời</Button>}>
          Quản lý có thể duyệt chấm công thay bạn.
        </Callout>
        <Callout tone="info" title="Lịch được gửi tự động">
          Nhắc lịch gửi trước giờ tập trung 30 phút.
        </Callout>
        <Callout tone="warning" title="2 người thiếu số CCCD">
          Cần bổ sung trước khi xuất vé máy bay.
        </Callout>
        <Callout tone="destructive" title="Không gửi được thông báo">
          Kiểm tra kết nối rồi gửi lại.
        </Callout>
      </Sample>
      <Sample name="Skeleton">
        <Skeleton className="h-5 w-60" />
      </Sample>
    </Showcase>
  );
}
