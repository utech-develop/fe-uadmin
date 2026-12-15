# Thống kê

Xem số sự kiện, số người tham gia và tỉ lệ điểm danh.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/stats`           | stats:read          | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `StatGroup`, `StackedBar`, `DataTable`, biểu đồ cột (2).

## Nghiệm thu

[TRV-1.4-05](../requirements/unou-system-features.md#trv-1.4-05)

Phiên đủ quyền → mở `/stats` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.4-05 — Chọn tập sự kiện có dữ liệu điểm danh → xem thống kê → đối chiếu tỉ lệ có mặt, điểm dừng trễ và khối lượng việc.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/stats/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#thong-ke`. Cần xác nhận kỳ thống kê và mẫu số của tỉ lệ điểm danh. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
