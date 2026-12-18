# Điểm danh

Vào nhanh điểm dừng đang mở từ menu.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/check-in`        | checkin:update      | Đã nối API |

## Luồng sử dụng

Có điểm dừng đang mở thì hiện ngay bảng điểm danh của điểm đó. Nhiều sự kiện chạy cùng lúc thì chọn ở đầu trang. Không có thì hiện các điểm sắp tới.

## Nghiệm thu

[TRV-1.5-01](../requirements/unou-system-features.md#trv-1.5-01), [TRV-1.5-02](../requirements/unou-system-features.md#trv-1.5-02), [TRV-1.5-03](../requirements/unou-system-features.md#trv-1.5-03)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở `/check-in` khi có sự kiện đang chạy → thấy đúng điểm dừng và danh sách chưa tới, cả ở màn 375px.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Chưa có điểm nào cần chốt riêng cho màn này.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/check-in/page.tsx>). Tham chiếu prototype: `menu Điểm danh`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
