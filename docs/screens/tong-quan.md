# Tổng quan

Xem sự kiện đang chạy, việc cần làm và số liệu trong ngày.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/`                | overview:read       | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `StatGroup`, `Panel accent`, `RouteProgress`, `PageColumns`, `ItemList`.

## Nghiệm thu

[TRV-1.4-01](../requirements/unou-system-features.md#trv-1.4-01)

Phiên đủ quyền → mở `/` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.4-01 — Có sự kiện đang chạy và sắp đi → mở tổng quan → phân biệt được hai nhóm và các việc chờ xử lý.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#tong-quan`. Cần xác nhận cách tính chỉ số theo ngày. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
