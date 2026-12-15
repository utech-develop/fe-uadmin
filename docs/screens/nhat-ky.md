# Nhật ký hoạt động

Tra ai đã thực hiện hành động gì và vào thời điểm nào.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/admin/audit-log` | system.audit:read   | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `Toolbar`, `ItemList`, `LoadMore`.

## Nghiệm thu

[SYS-4.3-04](../requirements/unou-system-features.md#sys-4.3-04)

Phiên đủ quyền → mở `/admin/audit-log` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- SYS-4.3-04 — Tìm hành động theo điều kiện → thấy người và thời điểm → lưu được tệp kết quả.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/admin/audit-log/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#quan-tri/nhat-ky`. Cần xác nhận bộ lọc hành động và thời hạn lưu. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
