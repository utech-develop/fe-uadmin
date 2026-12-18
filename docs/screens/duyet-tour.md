# Duyệt tour

Duyệt hoặc trả lại tour trước khi lên cổng.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/admin/tours`     | system.tour:review  | Đã nối API |

## Luồng sử dụng

Nhập mã số tour, đối chiếu lịch khởi hành, rồi duyệt hoặc trả lại kèm lý do. Bên dưới là các tour đang đăng.

## Nghiệm thu

[TRV-1.2-03](../requirements/unou-system-features.md#trv-1.2-03)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Duyệt tour đang chờ → báo thành công.
- Duyệt tour không ở trạng thái chờ → báo ngay tại ô mã số.
- Trả lại không có lý do → bị chặn.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- **Chưa xem được nội dung tour trước khi duyệt** và chưa có hàng chờ, vì backend thiếu API. Trang có cảnh báo.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/admin/tours/page.tsx>). Màn này không có trong prototype, được thiết kế thêm. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
