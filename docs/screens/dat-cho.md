# Đặt chỗ

Xác nhận giữ chỗ và ghi nhận thanh toán của khách.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/bookings`        | booking:manage      | Đã nối API |

## Luồng sử dụng

Tra bằng mã đặt chỗ và số điện thoại. Kết quả hiện khách, ngày đi, số người, tổng tiền và thao tác hợp lệ với trạng thái hiện tại. Huỷ phải nêu lý do.

## Nghiệm thu

[TRV-1.3-04](../requirements/unou-system-features.md#trv-1.3-04)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Tra mã mẫu → xác nhận giữ chỗ → ghi nhận đã thanh toán → trạng thái đổi theo từng bước.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Backend chưa có API liệt kê đặt chỗ của công ty, nên phải biết mã và số điện thoại.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/bookings/page.tsx>). Màn này không có trong prototype, được thiết kế thêm. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
