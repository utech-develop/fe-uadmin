# Đăng nhập

Mở phiên bằng tên đăng nhập và mật khẩu, trở lại trang được phép.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng   |
| ------------------ | ------------------- | ------------ |
| `/login`           | Khách               | Xác thực mẫu |

## Luồng sử dụng

Từ trang bị bảo vệ, proxy chuyển khách đến biểu mẫu cùng `callbackUrl`. Khách cũng có thể vào trực tiếp hoặc quay lại từ [quên mật khẩu](quen-mat-khau.md). `AuthLayout` có bộ chọn ngôn ngữ. Biểu mẫu có tên đăng nhập, mật khẩu, nút gửi và liên kết quên mật khẩu.

Tên đăng nhập được cắt khoảng trắng, dài 1–100 ký tự. Mật khẩu bắt buộc. Khi gửi, nút bị khóa. `signIn("credentials")` cập nhật phiên trước khi thay URL. `safeCallbackUrl` lọc đích về nội bộ. Tài khoản `admin` vào `/` sẽ được chuyển đến `/admin`. `APP_ENV=production` từ chối tài khoản mẫu.

Xem schema trong `src/features/auth/types/schemas.ts` và quy tắc dùng chung trong `src/shared/utils/validation.ts`. Đối chiếu `src/shared/auth/auth-options.server.ts`.

## Nghiệm thu

[FE-AUTH-001](../requirements/unou-system-features.md#fe-auth-001), [SYS-4.1-01](../requirements/unou-system-features.md#sys-4.1-01), [SYS-4.1-02](../requirements/unou-system-features.md#sys-4.1-02)

Sai thông tin → gửi → báo lỗi và giữ giá trị để sửa. Đúng tài khoản mẫu ở dev → gửi → trở về đích hợp lệ. Thiết kế ghi OTP qua SMS, code dùng mật khẩu.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- SYS-4.1-01 — Nhập điện thoại → nhận OTP qua SMS → mã hợp lệ cho phép mở phiên.
- SYS-4.1-02 — Chọn từng nhà cung cấp → hoàn tất xác thực → bổ sung điện thoại nếu được yêu cầu.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](../../src/features/auth/components/login-form.tsx). Cần chốt dùng mật khẩu hay OTP và nguồn xác thực thật. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
