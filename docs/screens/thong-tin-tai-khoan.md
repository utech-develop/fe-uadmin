# Thông tin tài khoản

Xem và sửa họ tên, đổi số điện thoại đăng nhập.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng  |
| ------------------ | ------------------- | ----------- |
| `/account/profile` | đã đăng nhập        | API đề xuất |

## Luồng sử dụng

Mở từ menu tài khoản. Sửa họ tên rồi lưu; tên trên thanh đầu trang đổi theo. “Đổi số” gửi mã OTP đến số mới, xác nhận xong mới đổi. Khối bên cạnh hiện loại tài khoản, tổ chức, vai trò, email, ngày tạo.

## Nghiệm thu

[SYS-4.1-07](../requirements/unou-system-features.md#sys-4.1-07)

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Lưu họ tên mới → tên ở thanh đầu trang đổi mà không cần đăng nhập lại.
- Đổi sang số đã dùng → báo lỗi tại ô; nhập sai mã → “Mã chưa đúng.”; nhập đúng → số mới hiện ngay.
- Quản trị viên và hướng dẫn viên đều xem được thông tin của mình.

Khách chưa đăng nhập mở URL → chuyển về đăng nhập.

## Giới hạn và phần cần chốt

- API là đề xuất, chỉ backend giả lập trả lời. Backend trả 404 thì trang chỉ hiện thông tin từ phiên đăng nhập, không cho sửa.
- Chuyển giữa nhiều tài khoản và nâng cá nhân lên doanh nghiệp chưa làm, chờ chốt quy tắc.
- Backend giả lập không giữ tên mới khi đăng nhập lại bằng tài khoản mẫu.

## Căn cứ

[Mã nguồn](../../src/features/auth/pages/profile-page.tsx). Tham chiếu prototype: menu tài khoản. [Hợp đồng backend](../api/backend-contract.md#api-đề-xuất) · [Độ phủ FE](../requirements/fe-coverage.md).
