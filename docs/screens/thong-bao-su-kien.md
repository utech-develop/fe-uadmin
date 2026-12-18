# Thông báo của sự kiện

Hẹn và xem lời nhắc của một sự kiện.

| Route hoặc phạm vi             | Người dùng và quyền                          | Hiện trạng |
| ------------------------------ | -------------------------------------------- | ---------- |
| `/events/[code]/notifications` | notification:read; gửi cần notification:send | Đã nối API |

## Luồng sử dụng

Chọn người nhận (tất cả hoặc người chưa điểm danh), kênh (ứng dụng hoặc SMS) và thời điểm: gửi ngay, chọn giờ, trước giờ tập trung. Lời nhắc chưa gửi huỷ được.

## Nghiệm thu

[TRV-1.5-04](../requirements/unou-system-features.md#trv-1.5-04), [LINK-03](../requirements/unou-system-features.md#link-03)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Để trống nội dung và giờ gửi → báo lỗi đúng ô.
- Chọn điểm dừng và “Trước giờ tập trung” 30 phút → lời nhắc hẹn đúng 06:00 cho giờ tập trung 06:30.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Chưa kiểm thử việc tin thật sự tới máy người nhận.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/events/[code]/notifications/page.tsx>). Tham chiếu prototype: `#chuong-trinh/<mã>/thong-bao`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
