# Hồ sơ doanh nghiệp

Thông tin chung, logo, hotline và giấy tờ xác minh.

| Route hoặc phạm vi      | Người dùng và quyền                            | Hiện trạng |
| ----------------------- | ---------------------------------------------- | ---------- |
| `/organization/profile` | organization:read; sửa cần organization:manage | Đã nối API |

## Luồng sử dụng

Thông tin ở đây cũng hiện trên trang đơn vị lữ hành của cổng. Người không có quyền sửa thấy bản đọc. Giấy tờ có ngày hết hạn và được nhắc trước khi hết hạn. Hạn mức và gói nằm ở [gói và thanh toán](goi-va-thanh-toan.md).

## Nghiệm thu

[ORG-3.1-01](../requirements/unou-system-features.md#org-3.1-01), [ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02), [ORG-3.1-04](../requirements/unou-system-features.md#org-3.1-04), [LINK-07](../requirements/unou-system-features.md#link-07)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Đổi hotline → lưu được.
- Thêm giấy tờ bằng liên kết → báo đã gửi duyệt.
- Hướng dẫn viên mở trang → thấy bản đọc.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Hotline sai → báo lỗi tại ô; đúng → lưu được.
- Giấy tờ thiếu liên kết hoặc dùng `http` → báo lỗi; `https` → “Đã gửi giấy tờ để duyệt”.

## Giới hạn và phần cần chốt

- Logo và giấy tờ là liên kết `https`, chưa tải tệp lên được.
- Chưa đối chiếu với trang công khai ở fe-ucms.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/organization/profile/page.tsx>). Tham chiếu prototype: `#ho-so, /giay-to, /han-muc`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
