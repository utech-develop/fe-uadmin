# Chi tiết tài khoản hệ thống

Xem một tài khoản, khoá, mở khoá hoặc đổi quyền quản trị.

| Route hoặc phạm vi     | Người dùng và quyền                                     | Hiện trạng  |
| ---------------------- | ------------------------------------------------------- | ----------- |
| `/admin/accounts/[id]` | system.account:read; thao tác cần system.account:manage | API đề xuất |

## Luồng sử dụng

Tài khoản cá nhân có danh sách sự kiện; thành viên tổ chức có liên kết đến tổ chức và vai trò. Khoá phải nêu lý do. Người đang chờ kích hoạt có nút gửi lại lời mời. Cấp hoặc gỡ quyền quản trị phải xác nhận, không áp dụng cho thành viên tổ chức. “Gửi thông báo” đưa một tin vào chuông của người nhận, không gửi SMS hay email. Tài khoản của chính mình không có nút thao tác.

Khi server trả dữ liệu mẫu, dưới tiêu đề có dòng báo “Dữ liệu mẫu”.

## Nghiệm thu

[SYS-4.3-03](../requirements/unou-system-features.md#sys-4.3-03)

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Khoá có lý do → hiện “Đã khoá” và lý do; mở khoá → về trạng thái cũ. Cả hai có trong mục Hoạt động.
- Cấp quyền quản trị rồi chuyển lại thành cá nhân → loại tài khoản đổi theo.
- Mở tài khoản đang đăng nhập → hiện “Đây là tài khoản của bạn”, không có nút.
- Gửi lại lời mời → hiện thông báo đã gửi.
- Mở mã không tồn tại → “Không tìm thấy tài khoản”.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, dữ liệu mẫu:

- Khoá tài khoản có lý do → hiện “Đã khoá”, lý do và dòng mới trong Hoạt động.
- Mở tài khoản của mình → “Đây là tài khoản của bạn”, không có nút.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, trên tài khoản mẫu: khoá rồi mở khoá → trạng thái và phần Hoạt động đổi ngay; mở hộp gửi thông báo và để trống → báo lỗi đúng ô, không gửi; tài khoản của chính mình không có nút thao tác.

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật: mở tài khoản mẫu → có dòng báo “Dữ liệu mẫu”.

## Giới hạn và phần cần chốt

- API là đề xuất. Ở dev và staging, backend trả 404 thì BFF trả dữ liệu mẫu ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)). Ở production màn hiện “Màn này chưa dùng được”.
- Backend phải thu hồi phiên khi khoá. Backend giả lập chưa chặn tài khoản mẫu đăng nhập sau khi khoá.

- Gửi thông báo dùng API thật, nhưng danh sách tài khoản là dữ liệu mẫu nên tin gửi cho tài khoản mẫu chỉ lưu trong bộ nhớ của app.

## Căn cứ

[Mã nguồn](../../src/features/system/pages/account-detail-page.tsx). Tham chiếu prototype: `#quan-tri/tai-khoan/<mã>`. [Hợp đồng backend](../api/backend-contract.md#api-đề-xuất) · [Độ phủ FE](../requirements/fe-coverage.md).
