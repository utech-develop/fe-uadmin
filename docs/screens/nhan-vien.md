# Nhân viên

Danh sách nhân viên, lời mời và quyền.

| Route hoặc phạm vi | Người dùng và quyền              | Hiện trạng |
| ------------------ | -------------------------------- | ---------- |
| `/hr/staff`        | staff:read; đổi cần staff:manage | Đã nối API |

## Luồng sử dụng

Lọc theo trạng thái và phòng ban, tìm theo tên, mã, số điện thoại. Mời từng người hoặc nhập Excel. Mã mời chỉ hiện một lần để sao chép. Đổi quyền, phòng ban, tạm nghỉ, khoá trong cùng một hộp thoại. Người chưa nhận lời mời hoặc đã nghỉ việc thì không đổi được; mời lại cùng số điện thoại để có mã mới.

Người được mời đăng nhập bằng tài khoản cá nhân có đúng số điện thoại đó rồi nhập mã ở [Thông tin tài khoản](thong-tin-tai-khoan.md). Từ lúc đó họ ở trạng thái Đang làm.

Hết hạn mức của gói thì nút mời bị khoá và có đường tới [gói và thanh toán](goi-va-thanh-toan.md).

## Nghiệm thu

[ORG-3.2-01](../requirements/unou-system-features.md#org-3.2-01)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mời một người → nhận mã mời.
- Nhập Excel từ tệp mẫu → xem trước từng dòng → tạo lời mời.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Mời với số điện thoại của người đang làm và mã đã có → báo lỗi tại hai ô. Mời lại người chờ kích hoạt không còn mã hiệu lực → có mã mới; mời thêm lần nữa khi mã còn hạn → bị từ chối.
- Nhập Excel 4 dòng, một dòng trùng mã, một dòng sai quyền → báo đúng dòng, thêm 2 người còn lại và hiện mã mời.
- Đổi quyền sang Điều hành và khoá tài khoản → lưu được.

## Giới hạn và phần cần chốt

- Mã mời có hạn 7 ngày. Chỉ mời lại được cùng số điện thoại khi mã đã hết hạn hoặc người đó đã nghỉ việc; mời lại người đã nghỉ thì mời từng người, nhập Excel vẫn coi là trùng số. Nhận lời mời không cho tài khoản cá nhân quyền xem dữ liệu của doanh nghiệp.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/hr/staff/page.tsx>). Tham chiếu prototype: `#nhan-vien`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
