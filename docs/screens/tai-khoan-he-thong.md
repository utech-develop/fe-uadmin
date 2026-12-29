# Tài khoản

Tra, lọc và thêm tài khoản trên toàn hệ thống.

| Route hoặc phạm vi | Người dùng và quyền                                 | Hiện trạng  |
| ------------------ | --------------------------------------------------- | ----------- |
| `/admin/accounts`  | system.account:read; thêm cần system.account:manage | API đề xuất |

## Luồng sử dụng

Lọc theo loại (cá nhân, thành viên tổ chức, quản trị) hoặc trạng thái (đã khoá, chờ kích hoạt), tìm theo tên, số điện thoại, tổ chức. Bộ lọc, sắp xếp, trang nằm trên URL. Số điện thoại trong danh sách được che. Hộp thoại “Thêm tài khoản” chọn loại; thành viên tổ chức phải chọn tổ chức chưa bị khoá và vai trò. Thêm xong mở [chi tiết tài khoản](chi-tiet-tai-khoan.md).

Khi server trả dữ liệu mẫu, dưới tiêu đề có dòng báo “Dữ liệu mẫu”.

## Nghiệm thu

[SYS-4.3-03](../requirements/unou-system-features.md#sys-4.3-03)

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Gửi form trống → báo lỗi ở họ tên và số điện thoại.
- Nhập số đã có tài khoản → báo “Số này đã có tài khoản.” tại ô số điện thoại.
- Nhập đúng → tạo tài khoản “Chờ kích hoạt” và mở trang chi tiết.
- Hướng dẫn viên mở URL → trang thiếu quyền; gọi thẳng BFF trả 403.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, dữ liệu mẫu:

- Mở danh sách → 34 tài khoản, loại tài khoản có nhãn màu, đúng số đếm từng nhóm.
- Thêm tài khoản cá nhân, bỏ chọn gửi SMS → mở trang chi tiết, trạng thái “Chờ kích hoạt”.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật: mở danh sách → có dòng báo “Dữ liệu mẫu”.

## Giới hạn và phần cần chốt

- API là đề xuất. Ở dev và staging, backend trả 404 thì BFF trả dữ liệu mẫu ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)). Ở production màn hiện “Màn này chưa dùng được”.
- Cần chốt cách gửi lời mời và thời hạn lời mời.

## Căn cứ

[Mã nguồn](../../src/features/system/pages/accounts-page.tsx). Tham chiếu prototype: `#quan-tri/tai-khoan`. [Hợp đồng backend](../api/backend-contract.md#api-đề-xuất) · [Độ phủ FE](../requirements/fe-coverage.md).
