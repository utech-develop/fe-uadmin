# Lịch phân công

Ai bận ngày nào, ở sự kiện nào.

| Route hoặc phạm vi | Người dùng và quyền                       | Hiện trạng |
| ------------------ | ----------------------------------------- | ---------- |
| `/hr/schedule`     | schedule:read; phân công cần staff:manage | Đã nối API |

## Luồng sử dụng

Lịch theo tuần, mỗi người một hàng. Lọc người có lịch và người còn trống. Khi phân công, lịch trùng được nêu rõ và chặn gửi.

## Nghiệm thu

[ORG-3.3-01](../requirements/unou-system-features.md#org-3.3-01), [ORG-3.3-02](../requirements/unou-system-features.md#org-3.3-02), [LINK-02](../requirements/unou-system-features.md#link-02)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Chọn người đang bận → hiện cảnh báo trùng lịch và không gửi được.
- Chọn người rảnh → lưu được.
- Hướng dẫn viên mở trang → chỉ xem.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Chọn sự kiện → lấy sẵn nội dung và giờ. Người đã có lịch trùng → hiện lịch trùng, nút Phân công bị khoá.
- Người rảnh → lưu được, lịch hiện đủ các ngày. Gỡ lịch có bước xác nhận → lịch biến mất.

## Giới hạn và phần cần chốt

- Cần xác nhận trùng lịch nên chặn hẳn hay chỉ cảnh báo.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/hr/schedule/page.tsx>). Tham chiếu prototype: `#lich-phan-cong`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
