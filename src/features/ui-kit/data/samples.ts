import type { Page } from "@/shared/api/types";
import type { DescriptionItem } from "@/shared/ui/description-list";
import type { ItineraryDay } from "@/shared/ui/itinerary";
import type { RouteStop } from "@/shared/ui/route-progress";
import type { BarSegment } from "@/shared/ui/stacked-bar";
import type { Step } from "@/shared/ui/stepper";
import type { Stat } from "@/shared/ui/stat-group";

/** Sample content of the component catalogue. Made up, Vietnamese only, not in the locale files on purpose. */
export const STATS: Stat[] = [
  { label: "Sự kiện đang chạy", value: 2, hint: "1 sự kiện kết thúc hôm nay", href: "/events" },
  { label: "Người tham gia hôm nay", value: 204, hint: "Trong 2 sự kiện" },
  { label: "Đã điểm danh", value: "71/84", hint: "Còn 13 người", hintTone: "destructive" },
  { label: "Nhắc lịch sẽ gửi", value: 2, hint: "Gần nhất lúc 13:30" },
];

export const SEGMENTS: BarSegment[] = [
  { label: "Xong", value: 12, tone: "done" },
  { label: "Đang làm", value: 5, tone: "doing" },
  { label: "Cần làm", value: 7, tone: "todo" },
];

export const ROUTE: RouteStop[] = [
  { id: "r1", time: "07:00", title: "Tập trung", state: "past", note: "84/84" },
  { id: "r2", time: "08:30", title: "Lăng Bác", state: "past", note: "82/84" },
  { id: "r3", time: "10:30", title: "Văn Miếu", state: "now", note: "71/84", href: "/check-in" },
  { id: "r4", time: "12:00", title: "Ăn trưa", state: "todo", minor: true },
  { id: "r5", time: "14:00", title: "Bảo tàng Dân tộc học", state: "todo" },
  { id: "r6", time: "16:30", title: "Về trường", state: "todo" },
];

export const DAYS: Omit<ItineraryDay, "stops">[] = [{ id: "d1", title: "Ngày 1", detail: "Thứ Bảy, 21/11/2026" }];

export const DETAILS: DescriptionItem[] = [
  { label: "Mã sự kiện", value: "HN-2111" },
  { label: "Thời gian", value: "21/11/2026, 07:00 – 16:30" },
  { label: "Điểm đến", value: "Hà Nội" },
  { label: "Phụ trách", value: "Trần Thu Hà" },
];

export const STEPS: Step[] = [
  { id: "info", title: "Thông tin", detail: "Tên, thời gian, điểm đến" },
  { id: "route", title: "Lịch trình", detail: "Điểm dừng, giờ điểm danh" },
  { id: "people", title: "Người tham gia", detail: "Nhập từ Excel hoặc thêm tay" },
  { id: "review", title: "Xem lại", detail: "Kiểm tra rồi tạo" },
];

export type SampleStaff = {
  id: string;
  name: string;
  phone: string;
  role: string;
  status: "active" | "paused" | "pending";
};

const STAFF: SampleStaff[] = [
  { id: "s1", name: "Trần Thu Hà", phone: "0900000101", role: "Hướng dẫn viên", status: "active" },
  { id: "s2", name: "Nguyễn Minh Tuấn", phone: "0900000102", role: "Điều hành", status: "active" },
  { id: "s3", name: "Phan Thị Ngọc", phone: "0900000103", role: "Quản lý", status: "paused" },
  { id: "s4", name: "Lê Quốc Bảo", phone: "0900000104", role: "Hướng dẫn viên", status: "pending" },
];

export const STAFF_PAGE: Page<SampleStaff> = { items: STAFF, page: 1, size: 10, total: 24, totalPages: 3 };
export const EMPTY_PAGE: Page<SampleStaff> = { items: [], page: 1, size: 10, total: 0, totalPages: 0 };
