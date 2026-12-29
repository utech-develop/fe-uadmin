# Người tham gia

Danh sách người tham gia, thông tin còn thiếu và vé.

| Route hoặc phạm vi            | Người dùng và quyền | Hiện trạng |
| ----------------------------- | ------------------- | ---------- |
| `/events/[code]/participants` | event:read          | Đã nối API |

## Luồng sử dụng

Lọc người thiếu thông tin và người chưa được gửi vé. Thêm tay, nhập Excel (kiểm tra từng dòng trước khi gửi), xuất Excel. Số điện thoại bị che trong danh sách.

Vé hiện mã QR và mã chữ để sao chép. “Đánh dấu đã gửi vé” chỉ ghi trạng thái, hộp xác nhận nói rõ điều này.

## Nghiệm thu

[TRV-1.4-04](../requirements/unou-system-features.md#trv-1.4-04)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở vé → thấy mã QR và mã vé.
- Bấm “Đánh dấu đã gửi vé” → hiện hộp xác nhận nêu rõ hệ thống không tự gửi và không bỏ đánh dấu được.

Đã kiểm thử ngày 29/12/2026 với backend thật: thêm một người chỉ có tên, mở vé, xác nhận “Đã gửi vé” cho 2 người → cả hai chuyển từ “Chưa gửi vé” sang “Đã gửi vé”.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Mở vé, đánh dấu đã gửi vé cho cả danh sách → chuyển sang “Đã gửi vé”.

## Giới hạn và phần cần chốt

- Backend chưa tự gửi vé và chưa cho sửa, xoá người tham gia.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/events/[code]/participants/page.tsx>). Tham chiếu prototype: `#chuong-trinh/<mã>/nguoi-tham-gia`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
