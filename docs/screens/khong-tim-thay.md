# Không tìm thấy trang

Khi địa chỉ chưa có trang, thấy thông báo 404 và đường về trang đầu.

| Route hoặc phạm vi | Người dùng và quyền      | Hiện trạng      |
| ------------------ | ------------------------ | --------------- |
| `/[...rest]`       | Đã qua kiểm tra truy cập | Đã có giao diện |

## Luồng sử dụng

Route `[...rest]` gọi `notFound()` sau kiểm tra phiên và quyền. Trang dùng chung cho URL chưa khớp và các trang gọi `notFound()` trong `(app)`.

`StatusPage` hiển thị 404, tiêu đề theo locale, mô tả và nút về `homePath(user)`. Trạng thái này cũng dùng khi `/ui-kit` bị ẩn ở production. Khung điều hướng giữ lối về trang đầu.

## Nghiệm thu

[FE-NAV-002](../requirements/unou-system-features.md#fe-nav-002)

Đã đăng nhập → mở một URL chưa khai báo và được proxy cho qua → thấy 404. Chọn về trang đầu → `/admin` với quản trị hệ thống hoặc `/` với tài khoản làm việc.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/not-found.tsx>). Proxy kiểm tra phiên và quyền trước khi render. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
