# Thông tin tài khoản

Xem họ tên, thông tin liên hệ và gói đang dùng.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/account/profile` | đã đăng nhập        | Trang chờ  |

## Luồng sử dụng

Mở từ menu tài khoản.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `Panel`, `TextField`.

## Nghiệm thu

[SYS-4.1-07](../requirements/unou-system-features.md#sys-4.1-07)

Phiên đủ quyền → mở `/account/profile` → thấy tiêu đề và nội dung đang xây dựng. Khách chưa đăng nhập → mở URL → chuyển về đăng nhập.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- SYS-4.1-07 — Mở menu tài khoản → truy cập hồ sơ, chuyển tài khoản, nâng cấp hoặc đăng xuất theo điều kiện áp dụng.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/account/profile/page.tsx>). Tham chiếu thiết kế ghi trong repo: menu tài khoản. Cần xác nhận nguồn gói dịch vụ và các trường được sửa. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
