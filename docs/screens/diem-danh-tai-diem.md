# Điểm danh tại điểm dừng

Ghi nhận người có mặt ở một điểm dừng và biết ngay ai chưa tới.

| Route hoặc phạm vi                  | Người dùng và quyền                | Hiện trạng |
| ----------------------------------- | ---------------------------------- | ---------- |
| `/events/[code]/itinerary/[stopId]` | event:read; ghi cần checkin:update | Đã nối API |

## Luồng sử dụng

Danh sách mở sẵn ở nhóm “Chưa tới”, có nút gọi điện và nút “Có mặt” cho từng người. Trạng thái khác: muộn, vắng, có phép.

Quét vé bằng camera, máy quét hoặc nhập mã. Có nút nhắc riêng những người chưa tới.

## Nghiệm thu

[TRV-1.5-01](../requirements/unou-system-features.md#trv-1.5-01), [TRV-1.5-02](../requirements/unou-system-features.md#trv-1.5-02), [TRV-1.5-03](../requirements/unou-system-features.md#trv-1.5-03)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Bấm “Có mặt” → số người có mặt tăng 1.
- Nhập mã vé hợp lệ → tăng 1 và hiện tên.
- Nhập mã sai → báo mã không thuộc sự kiện này.
- Trình duyệt chặn camera → hiện hướng dẫn cho phép camera hoặc nhập mã.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- **Chưa quét thử bằng camera thật**, vì trình duyệt dùng để kiểm thử chặn camera.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/events/[code]/itinerary/[stopId]/page.tsx>). Tham chiếu prototype: `#chuong-trinh/<mã>/diem-danh/<điểm>`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
