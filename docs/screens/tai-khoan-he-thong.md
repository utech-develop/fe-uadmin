# Tài khoản

Tra tài khoản và trạng thái của từng tài khoản trên toàn hệ thống.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/admin/accounts`  | system.account:read | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền. Màn tiếp theo trong thiết kế gồm [Chi tiết tài khoản hệ thống](chi-tiet-tai-khoan.md).

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `Toolbar`, `DataTable`, `Person`.

## Nghiệm thu

[SYS-4.3-03](../requirements/unou-system-features.md#sys-4.3-03)

Phiên đủ quyền → mở `/admin/accounts` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- SYS-4.3-03 — Tra một tài khoản và sự kiện của nhiều đơn vị → nhìn thấy đúng dữ liệu trong khu vực hệ thống.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/admin/accounts/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#quan-tri/tai-khoan`. Cần xác nhận bộ lọc trạng thái và nguồn tài khoản. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
