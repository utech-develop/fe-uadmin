# Cấu hình doanh nghiệp

Xem các danh mục và thiết lập áp dụng cho sự kiện của doanh nghiệp.

| Route hoặc phạm vi       | Người dùng và quyền | Hiện trạng |
| ------------------------ | ------------------- | ---------- |
| `/organization/settings` | organization:read   | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `LinkTabs`, `ItemList`, `Dialog`.

## Nghiệm thu

[ORG-3.1-03](../requirements/unou-system-features.md#org-3.1-03)

Phiên đủ quyền → mở `/organization/settings` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- ORG-3.1-03 — Mở cấu hình doanh nghiệp → phân biệt danh mục phòng ban, chức danh và vai trò sự kiện.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/organization/settings/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#cau-hinh/<danh mục>`. Cần xác nhận danh mục được sửa và quyền lưu. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
