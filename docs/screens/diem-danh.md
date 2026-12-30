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

Đã kiểm thử ngày 29/12/2026 với backend thật, tài khoản cá nhân, một sự kiện thử:

- Khách chưa điểm danh nằm ở “Chưa tới” (backend trả dòng `NOT_CHECKED` cho họ, app bỏ dòng này).
- Bấm “Có mặt” → 1/1, đếm vào “Đánh dấu tay”. Nhập mã vé sai → báo mã không thuộc sự kiện. Nhập đúng mã → đếm vào “Quét vé QR”.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Có mặt, vắng và nhập mã vé đúng → số đếm đổi ngay; mã sai → báo mã không thuộc sự kiện.

## Giới hạn và phần cần chốt

- Chưa thử quét bằng camera.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/check-in/page.tsx>). Tham chiếu prototype: `menu Điểm danh`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
