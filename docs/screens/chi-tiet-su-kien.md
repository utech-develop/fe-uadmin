# Tổng quan sự kiện

Thông tin, tuyến điểm dừng và tiến độ của một sự kiện.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/events/[code]`   | event:read          | Đã nối API |

## Luồng sử dụng

Các tab: tổng quan, [phân công](giai-doan.md), [lịch trình](lich-trinh.md), [người tham gia](nguoi-tham-gia.md), [thông báo](thong-bao-su-kien.md). Địa chỉ dùng mã sự kiện. Mã lạ hoặc của đơn vị khác hiện “Không tìm thấy sự kiện”.

## Nghiệm thu

[TRV-1.4-01](../requirements/unou-system-features.md#trv-1.4-01), [TRV-1.5-03](../requirements/unou-system-features.md#trv-1.5-03)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở sự kiện vừa tạo và sự kiện đang chạy → đúng thông tin, số đếm trên tab khớp nội dung.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Số có mặt ở điểm dừng đang mở tự cập nhật mỗi 10 giây bằng cách hỏi lại, vì backend chưa có kênh đẩy.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/events/[code]/page.tsx>). Tham chiếu prototype: `#chuong-trinh/<mã>/tong-quan`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
