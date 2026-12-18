# Nhân viên

Danh sách nhân viên, lời mời và quyền.

| Route hoặc phạm vi | Người dùng và quyền              | Hiện trạng |
| ------------------ | -------------------------------- | ---------- |
| `/hr/staff`        | staff:read; đổi cần staff:manage | Đã nối API |

## Luồng sử dụng

Lọc theo trạng thái và phòng ban, tìm theo tên, mã, số điện thoại. Mời từng người hoặc nhập Excel. Mã mời chỉ hiện một lần để sao chép. Đổi quyền, phòng ban, tạm nghỉ, khoá trong cùng một hộp thoại.

Hết hạn mức của gói thì nút mời bị khoá và có đường tới [gói và thanh toán](goi-va-thanh-toan.md).

## Nghiệm thu

[ORG-3.2-01](../requirements/unou-system-features.md#org-3.2-01)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mời một người → nhận mã mời.
- Nhập Excel từ tệp mẫu → xem trước từng dòng → tạo lời mời.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Chưa thử lưu đổi quyền và khoá tài khoản.
- Quy ước mã mời và thời hạn do backend quyết định.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/hr/staff/page.tsx>). Tham chiếu prototype: `#nhan-vien`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
