# Đổi mật khẩu

Xác thực mật khẩu hiện tại trước khi lưu mật khẩu mới.

| Route hoặc phạm vi         | Người dùng và quyền | Hiện trạng   |
| -------------------------- | ------------------- | ------------ |
| `/account/change-password` | Đã đăng nhập        | Xác thực mẫu |

Chỉ có khi chạy chế độ mẫu. Nhóm API quản trị hiện chưa cung cấp thao tác này.

## Luồng sử dụng

Từ menu tài khoản, mở trang trong khung có menu. `PageHeader` và `Panel` bao quanh ba `TextField`. Người dùng cần phiên còn hiệu lực.

Bắt buộc mật khẩu hiện tại. Mật khẩu mới tối thiểu 8 ký tự, có chữ thường, chữ hoa và chữ số. Xác nhận phải trùng. Khi đang gửi, nút bị khóa. Server kiểm tra người dùng trong phiên và mật khẩu hiện tại. Form dùng `useUnsavedChanges` khi đã sửa.

Xem schema trong `src/features/auth/types/schemas.ts` và quy tắc dùng chung trong `src/shared/utils/validation.ts`. Các mutation đi qua `src/features/auth/api/auth-api.ts` và `src/features/auth/api/auth-actions.ts`.

## Nghiệm thu

[FE-AUTH-004](../requirements/unou-system-features.md#fe-auth-004)

Sai mật khẩu hiện tại → gửi → lỗi tại trường và giữ dữ liệu. Đúng mật khẩu → gửi → toast thành công, cả ba trường trở về trống. Sau [đăng xuất](khung-ung-dung.md), mật khẩu mới có tác dụng trong cùng tiến trình.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](../../src/features/auth/components/change-password-form.tsx). Mật khẩu mẫu chỉ tồn tại trong bộ nhớ tiến trình. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
