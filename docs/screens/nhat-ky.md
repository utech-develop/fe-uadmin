# Nhật ký hoạt động

Tra ai đã làm gì, vào lúc nào.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng  |
| ------------------ | ------------------- | ----------- |
| `/admin/audit-log` | system.audit:read   | API đề xuất |

## Luồng sử dụng

Lọc theo loại hoạt động, tìm theo người thực hiện, hành động, chi tiết. Tên người mở trang tài khoản. “Xuất Excel” lưu các dòng khớp bộ lọc.

Khi server trả dữ liệu mẫu, dưới tiêu đề có dòng báo “Dữ liệu mẫu”.

## Nghiệm thu

[SYS-4.3-04](../requirements/unou-system-features.md#sys-4.3-04)

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Đổi cài đặt, khoá tài khoản, đổi hạn mức → có dòng mới trong nhật ký.
- Mở `?kind=AUTH` → chỉ còn hoạt động đăng nhập.
- Bấm “Xuất Excel” → tạo tệp `nhat-ky-hoat-dong-<ngày>.xlsx`. Chưa mở tệp bằng Excel để so từng dòng.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, dữ liệu mẫu:

- Mở danh sách → 14 dòng; thao tác vừa làm trên tài khoản, tổ chức mẫu được ghi thêm.
- Tìm “otp” → còn 2 dòng.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật: mở danh sách → có dòng báo “Dữ liệu mẫu”.

## Giới hạn và phần cần chốt

- API là đề xuất. Ở dev và staging, backend trả 404 thì BFF trả dữ liệu mẫu ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)). Ở production màn hiện “Màn này chưa dùng được”.
- Prototype ghi thời hạn lưu 12 tháng; cần backend xác nhận.
- Backend phải che số điện thoại và không ghi token vào phần chi tiết.

## Căn cứ

[Mã nguồn](../../src/features/system/pages/audit-log-page.tsx). Tham chiếu prototype: `#quan-tri/nhat-ky`. [Hợp đồng backend](../api/backend-contract.md#api-đề-xuất) · [Độ phủ FE](../requirements/fe-coverage.md).
