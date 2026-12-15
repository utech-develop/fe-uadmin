# Cài đặt hệ thống

Xem và cấu hình hạn mức, gói dịch vụ và thiết lập chung.

| Route hoặc phạm vi | Người dùng và quyền   | Hiện trạng |
| ------------------ | --------------------- | ---------- |
| `/admin/settings`  | system.setting:manage | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `Panel`, `NumberField`, `ActionBar`.

## Nghiệm thu

[SYS-4.3-05](../requirements/unou-system-features.md#sys-4.3-05)

Phiên đủ quyền → mở `/admin/settings` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- SYS-4.3-05 — Sửa hạn mức mặc định, nhà cung cấp SMS, brandname → lưu → đọc lại đúng cấu hình.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/admin/settings/page.tsx>). Tham chiếu thiết kế ghi trong repo: cài đặt hệ thống. Cần xác nhận giới hạn giá trị và thời điểm áp dụng. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
