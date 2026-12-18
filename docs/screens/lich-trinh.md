# Lịch trình sự kiện

Các điểm dừng theo ngày, giờ tập trung và số người có mặt.

| Route hoặc phạm vi         | Người dùng và quyền | Hiện trạng |
| -------------------------- | ------------------- | ---------- |
| `/events/[code]/itinerary` | event:read          | Đã nối API |

## Luồng sử dụng

Điểm dừng đang mở được làm nổi và có nút điểm danh. Người có quyền `event:update` thêm được điểm dừng. Điểm danh mở trước giờ tập trung 15 phút.

## Nghiệm thu

[TRV-1.4-02](../requirements/unou-system-features.md#trv-1.4-02), [TRV-1.5-03](../requirements/unou-system-features.md#trv-1.5-03)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở lịch trình của sự kiện đang chạy → thấy điểm đã qua, đang mở và chưa tới.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Backend chưa có API sửa, xoá hay đổi thứ tự điểm dừng.
- Mốc 15 phút là giả định của app.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/events/[code]/itinerary/page.tsx>). Tham chiếu prototype: `#chuong-trinh/<mã>/lich-trinh`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
