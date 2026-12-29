# Tổng quan hệ thống

Xem số liệu tổ chức, tài khoản, sự kiện, SMS và việc cần xử lý.

| Route hoặc phạm vi | Người dùng và quyền  | Hiện trạng  |
| ------------------ | -------------------- | ----------- |
| `/admin`           | system.overview:read | API đề xuất |

## Luồng sử dụng

Bốn chỉ số: tổ chức, tài khoản cá nhân, sự kiện đang mở, SMS tháng này. Ba chỉ số đầu mở danh sách tương ứng. Bên dưới là 6 hoạt động gần nhất và khối “Cần xử lý” gồm hồ sơ chờ duyệt, SMS từ 80% hạn mức, số điện thoại bị khoá tạm vì nhập sai OTP.

Khi server trả dữ liệu mẫu, dưới tiêu đề có dòng báo “Dữ liệu mẫu”.

## Nghiệm thu

[SYS-4.3-01](../requirements/unou-system-features.md#sys-4.3-01)

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Mở `/admin` → thấy đủ bốn chỉ số, hoạt động gần đây và ba việc cần xử lý.
- Màn 375px không tràn ngang; bản tiếng Anh hiện đủ chuỗi.
- Giả lập API trả 404 → hiện lời báo chưa dùng được.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, dữ liệu mẫu:

- Mở `/admin` → bốn chỉ số (11 tổ chức, 6 cá nhân, 11 sự kiện, SMS 82%), 6 hoạt động gần đây, 3 việc cần xử lý kèm mã số thuế và số tin đã dùng.
- Mở `/en/admin` → hiện bản tiếng Anh.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật: mở `/admin` → có dòng báo “Dữ liệu mẫu” dưới tiêu đề; chuyển sang Cài đặt rồi quay lại → dòng báo mất rồi hiện lại.

## Giới hạn và phần cần chốt

- API là đề xuất. Ở dev và staging, backend trả 404 thì BFF trả dữ liệu mẫu ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)). Ở production màn hiện “Màn này chưa dùng được”.
- Cần chốt định nghĩa “sự kiện đang mở” và mốc tính lượt điểm danh trong ngày.

## Căn cứ

[Mã nguồn](../../src/features/system/pages/overview-page.tsx). Tham chiếu prototype: `#quan-tri`. [Hợp đồng backend](../api/backend-contract.md#api-đề-xuất) · [Độ phủ FE](../requirements/fe-coverage.md).
