# Thống kê

Tỉ lệ có mặt, điểm dừng hay trễ và khối lượng việc.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/stats`           | stats:read          | Đã nối API |

## Luồng sử dụng

Chọn khoảng thời gian. Tỉ lệ có mặt tính trên các điểm dừng đã qua có điểm danh. Khối lượng việc đếm theo từng người. Xuất được Excel.

## Nghiệm thu

[TRV-1.4-05](../requirements/unou-system-features.md#trv-1.4-05)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở với 30 ngày qua → thấy tỉ lệ có mặt, điểm dừng hay trễ và khối lượng việc.
- Vai trò hướng dẫn viên không thấy mục này trong menu.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Mở với 30 ngày qua → số liệu hiện đủ, tỉ lệ viết theo ngôn ngữ (7,4%).

## Giới hạn và phần cần chốt

- Chưa thử nút xuất Excel.
- Cần xác nhận mẫu số của tỉ lệ có mặt.
- Số liệu tính ở trình duyệt, sẽ chậm khi có nhiều sự kiện.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/stats/page.tsx>). Tham chiếu prototype: `#thong-ke`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
