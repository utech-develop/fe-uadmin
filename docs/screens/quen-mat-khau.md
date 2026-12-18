# Quên mật khẩu

Gửi email hợp lệ và nhận cùng thông báo cho địa chỉ có hoặc chưa có tài khoản.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng   |
| ------------------ | ------------------- | ------------ |
| `/forgot-password` | Khách               | Xác thực mẫu |

Chỉ có khi chạy chế độ mẫu. Nhóm API quản trị hiện chưa cung cấp thao tác này.

## Luồng sử dụng

Từ [đăng nhập](dang-nhap.md), chọn quên mật khẩu. Trong `AuthLayout`, biểu mẫu gồm email, nút gửi và liên kết quay về. Trạng thái sau gửi nằm tại cùng URL.

Email bắt buộc, bỏ khoảng trắng hai đầu và kiểm tra định dạng. Nút gửi bị khóa trong khi chờ. Lỗi mutation hiện `Callout` và giữ email. Server chỉ tạo ánh xạ token trong bộ nhớ khi email trùng dữ liệu mẫu. Cả hai trường hợp đều trả thành công.

Xem schema trong `src/features/auth/types/schemas.ts` và quy tắc dùng chung trong `src/shared/utils/validation.ts`. Các mutation đi qua `src/features/auth/api/auth-api.ts` và `src/features/auth/api/auth-actions.ts`.

## Nghiệm thu

[FE-AUTH-002](../requirements/unou-system-features.md#fe-auth-002)

Khách dùng email hợp lệ ngoài danh sách mẫu → gửi → biểu mẫu được thay bằng thông báo chung và liên kết về đăng nhập. Đã kiểm thử trường hợp này trên Edge tại `/en/forgot-password` ngày 15/12/2026. [Đặt lại mật khẩu](dat-lai-mat-khau.md) cần liên kết có token.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](../../src/features/auth/components/forgot-password-form.tsx). Chưa gửi email thật, chưa có dịch vụ phát liên kết. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
