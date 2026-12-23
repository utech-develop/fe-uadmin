# Cài đặt hệ thống

Cấu hình gửi SMS, mã OTP và hạn mức theo loại tài khoản.

| Route hoặc phạm vi | Người dùng và quyền   | Hiện trạng  |
| ------------------ | --------------------- | ----------- |
| `/admin/settings`  | system.setting:manage | API đề xuất |

## Luồng sử dụng

Bốn nhóm: gửi SMS, đăng nhập bằng OTP, hạn mức cá nhân và tổ chức, nhắc nhở. Nút lưu chỉ bật khi có thay đổi. Rời trang khi chưa lưu sẽ hỏi lại. Hạn mức cá nhân không được lớn hơn tổ chức. SMS của tài khoản cá nhân cố định theo hệ thống.

## Nghiệm thu

[SYS-4.3-05](../requirements/unou-system-features.md#sys-4.3-05)

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Nhập brandname 2 ký tự, thời hạn mã 30 phút, hạn mức cá nhân lớn hơn tổ chức → báo ba lỗi tại ô và ở thanh lưu.
- Sửa đúng rồi lưu → hiện giá trị mới và giờ lưu cuối.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, dữ liệu mẫu:

- Đổi thời hạn mã OTP từ 5 thành 6 phút rồi lưu → báo đã lưu, thời điểm lưu cuối cập nhật.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- API là đề xuất. Ở dev và staging, backend trả 404 thì BFF trả dữ liệu mẫu ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)). Ở production màn hiện “Màn này chưa dùng được”.
- Giới hạn giá trị (mã OTP tối đa 15 phút, brandname 3–11 ký tự) là giả định, cần backend chốt.

## Căn cứ

[Mã nguồn](../../src/features/system/pages/settings-page.tsx). Tham chiếu prototype: cài đặt hệ thống. [Hợp đồng backend](../api/backend-contract.md#api-đề-xuất) · [Độ phủ FE](../requirements/fe-coverage.md).
