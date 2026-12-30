# Cài đặt hệ thống

Cấu hình gửi SMS, mã OTP và hạn mức theo loại tài khoản.

| Route hoặc phạm vi | Người dùng và quyền   | Hiện trạng |
| ------------------ | --------------------- | ---------- |
| `/admin/settings`  | system.setting:manage | Đã nối API |

## Luồng sử dụng

Bốn nhóm: gửi SMS, đăng nhập bằng OTP, hạn mức cá nhân và tổ chức, nhắc nhở. Nút lưu chỉ bật khi có thay đổi. Rời trang khi chưa lưu sẽ hỏi lại. Hạn mức cá nhân không được lớn hơn tổ chức. SMS của tài khoản cá nhân cố định theo hệ thống. Mỗi ô là một cài đặt riêng trên backend; khi lưu chỉ gửi ô đã đổi hoặc chưa từng lưu. Ô chưa từng lưu hiện giá trị gợi ý kèm thông báo.

## Nghiệm thu

[SYS-4.3-05](../requirements/unou-system-features.md#sys-4.3-05)

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Nhập brandname 2 ký tự, thời hạn mã 30 phút, hạn mức cá nhân lớn hơn tổ chức → báo ba lỗi tại ô và ở thanh lưu.
- Sửa đúng rồi lưu → hiện giá trị mới và giờ lưu cuối.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, dữ liệu mẫu:

- Đổi thời hạn mã OTP từ 5 thành 6 phút rồi lưu → báo đã lưu, thời điểm lưu cuối cập nhật.

Đã kiểm thử ngày 27/12/2026 trên Claude in Chrome tại `localhost:3001` bằng backend thật: mở trang → đọc được cài đặt, báo 13 cài đặt chưa từng được lưu và hiện giá trị gợi ý. Chưa thử lưu, vì sẽ ghi vào cơ sở dữ liệu dùng chung.

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome tại `localhost:3001` bằng backend thật: bấm “Lưu cài đặt” với 13 giá trị gợi ý → 13 lệnh `PUT` trả 200; tải lại trang thấy đủ 13 giá trị như đã gửi, không còn thông báo chưa từng lưu.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, không lưu: nhập thời hạn mã 99 phút rồi lưu → báo lỗi tại ô và “Còn 1 chỗ cần sửa”, giá trị trên server vẫn là 5.

## Giới hạn và phần cần chốt

- Backend chưa ghi lần lưu cài đặt vào nhật ký (đã đối chiếu mã nguồn `e56df4f`).
- Backend lưu các giá trị nhưng phần gửi SMS, OTP và hạn mức chưa đọc chúng. Trang có ghi rõ.
- Tên các `key` do app đặt, cần backend xác nhận.
- Giới hạn giá trị (mã OTP tối đa 15 phút, brandname 3–11 ký tự) là giả định, cần backend chốt.

## Căn cứ

[Mã nguồn](../../src/features/system/pages/settings-page.tsx). Tham chiếu prototype: cài đặt hệ thống. [Hợp đồng backend](../api/backend-contract.md#quy-ước-app-tự-đặt) · [Độ phủ FE](../requirements/fe-coverage.md).
