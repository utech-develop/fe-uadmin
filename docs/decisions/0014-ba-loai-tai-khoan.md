# 0014. Đăng nhập và đăng ký theo loại tài khoản của backend

- Trạng thái: Đã chấp nhận
- Ngày: 24/12/2026

## Bối cảnh

Backend có bốn loại tài khoản và đã mở API đăng ký `signups`. App trước đó chỉ nhận `ADMIN`, giá trị backend không còn dùng, nên không ai đăng nhập được. Mỗi doanh nghiệp chỉ có một tài khoản; tài khoản cá nhân ngang cấp với doanh nghiệp.

## Quyết định

| Backend          | `accountType` trong app | Quyền                                                      |
| ---------------- | ----------------------- | ---------------------------------------------------------- |
| `SUPER_ADMIN`    | `admin`                 | `SYSTEM_PERMISSIONS`                                       |
| `BUSINESS_OWNER` | `org`                   | `OWNER_PERMISSIONS`; thiếu công ty thì chỉ `overview:read` |
| `INDIVIDUAL`     | `personal`              | `PERSONAL_PERMISSIONS`                                     |
| `CUSTOMER`       | không vào được          | Dùng website công khai                                     |

- App gán quyền theo loại tài khoản vì backend chưa trả quyền. Phiên thật không có `orgRole`.
- Công ty lấy từ `companyId` trong `auth/admin/me`. Backend hiện chưa trả trường này: tài khoản doanh nghiệp vẫn đăng nhập được, trang chủ báo chưa mở được khu vực doanh nghiệp và menu ẩn các mục còn lại. Backend trả `companyId` thì app tự dùng, không phải sửa code.
- Đăng ký gọi `signups` rồi `signups/{id}/confirm`. Backend không trả phiên sau khi xác nhận, nên người dùng đăng nhập lại bằng OTP, số điện thoại điền sẵn.
- Chế độ mẫu dùng cùng luồng; backend giả lập trả lời cùng đường dẫn, kèm `companyId`.

Quyết định này thay điều kiện "chỉ quản trị viên" của ADR 0010 và 0011.

## Hệ quả

Doanh nghiệp chưa dùng được khu vực làm việc với backend thật cho tới khi có `companyId`. Trang chủ sale (`SalePage`) giữ lại nhưng không loại tài khoản nào mở tới, chờ chốt phần affiliate.

## Khi nào xem lại

Khi backend tự lấy công ty từ token, trả quyền chi tiết, trả phiên ngay sau đăng ký, hoặc khi chốt nghiệp vụ affiliate cho tài khoản cá nhân.
