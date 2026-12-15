# 0008. Một app cho hai khu vực, một bảng quyền

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-15

## Bối cảnh

Prototype có hai khu vực: làm việc (doanh nghiệp, cá nhân) và quản trị hệ thống. Hai khu vực khác menu nhưng dùng chung khung, component, đăng nhập và nhiều kiểu dữ liệu.

## Quyết định

- Một app Next.js. Khu vực làm việc ở gốc (`/`, `/events`, `/hr/...`), quản trị hệ thống dưới `/admin`.
- `accountType` (`admin`, `org`, `personal`) quyết định menu và trang đầu tiên. Quyền chi tiết lấy từ `user.permissions`, không suy ra từ vai trò trong code giao diện.
- `ROUTE_RULES` trong `src/shared/auth/access.ts` là bảng duy nhất nối đường dẫn với quyền. `src/proxy.ts` chặn theo bảng này, menu và tab ẩn mục cũng theo bảng này.
- Trừ ba trang đăng nhập, quên và đặt lại mật khẩu, mọi trang đều cần đăng nhập. Không có danh sách "trang cần bảo vệ" để quên cập nhật.

## Hệ quả

- Thêm trang có yêu cầu quyền thì thêm một dòng vào `ROUTE_RULES`. Trang không có trong bảng thì ai đăng nhập cũng mở được.
- Bảng quyền ở frontend chỉ để điều hướng và ẩn hiện. Backend vẫn phải kiểm tra lại mọi thao tác.
- Trạng thái thu gọn menu nằm trong cookie `uadmin_sidebar` (không phải `localStorage`) để server render đúng độ rộng ngay từ đầu.

## Khi nào xem lại

Khi quản trị hệ thống cần tên miền, chính sách mạng hoặc chu kỳ phát hành riêng: tách `/admin` thành app khác.
