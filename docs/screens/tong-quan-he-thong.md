# Tổng quan hệ thống

Xem số liệu tổ chức, tài khoản và sự kiện toàn hệ thống.

| Route hoặc phạm vi | Người dùng và quyền  | Hiện trạng |
| ------------------ | -------------------- | ---------- |
| `/admin`           | system.overview:read | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `StatGroup`, `ItemList`, biểu đồ cột (2).

## Nghiệm thu

[SYS-4.3-01](../requirements/unou-system-features.md#sys-4.3-01)

Phiên đủ quyền → mở `/admin` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- SYS-4.3-01 — Quản trị viên mở tổng quan → thấy số liệu toàn hệ thống.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/admin/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#quan-tri`. Cần xác nhận chỉ số và kỳ tổng hợp toàn hệ thống. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
