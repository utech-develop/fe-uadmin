# Đặt lại mật khẩu

Đặt mật khẩu mới bằng liên kết hợp lệ, sau đó về đăng nhập.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng   |
| ------------------ | ------------------- | ------------ |
| `/reset-password`  | Khách có token      | Xác thực mẫu |

Chỉ có khi chạy chế độ mẫu. Nhóm API quản trị hiện chưa cung cấp thao tác này.

## Luồng sử dụng

Lối vào dự kiến là liên kết trong email sau bước [quên mật khẩu](quen-mat-khau.md). `AuthLayout` chứa hai trường mật khẩu mới và xác nhận. Khi thiếu `?token=`, trang chỉ hiện cảnh báo trong vùng biểu mẫu.

Mật khẩu mới tối thiểu 8 ký tự, có chữ thường, chữ hoa và chữ số. Xác nhận phải trùng. Nút gửi bị khóa trong khi chờ. Server tra token trong kho mẫu, đổi mật khẩu và xóa token khi thành công. Lỗi token hiện cảnh báo, giữ hai giá trị đã nhập.

Xem schema trong `src/features/auth/types/schemas.ts` và quy tắc dùng chung trong `src/shared/utils/validation.ts`. Các mutation đi qua `src/features/auth/api/auth-api.ts` và `src/features/auth/api/auth-actions.ts`.

## Nghiệm thu

[FE-AUTH-003](../requirements/unou-system-features.md#fe-auth-003)

Thiếu token → mở trang → được hướng dẫn mở lại liên kết trong email. Đã kiểm thử trên Edge tại `/en/reset-password` ngày 15/12/2026. Token hợp lệ → gửi hai mật khẩu khớp → thấy thông báo và nút về [đăng nhập](dang-nhap.md).

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](../../src/features/auth/components/reset-password-form.tsx). Cần backend phát token riêng, giới hạn thời gian và lưu mật khẩu. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
