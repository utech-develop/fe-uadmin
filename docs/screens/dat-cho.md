# Đặt chỗ

Xác nhận giữ chỗ và ghi nhận thanh toán của khách.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/bookings`        | booking:manage      | Đã nối API |

## Luồng sử dụng

Danh sách giữ chỗ của công ty chia theo nhóm (mặc định Chờ xác nhận), tìm theo mã, tên, số điện thoại; tab Giữ chỗ trong chi tiết tour lọc theo tour. Bấm một dòng mở hộp thoại: thông tin khách (số điện thoại che), tiến độ 4 bước, nút Gọi khách và bước kế tiếp (Xác nhận → Đã nhận tiền → Xếp vào đoàn). Huỷ chọn lý do có sẵn. Giữ chỗ đã xác nhận có hạn chuyển khoản 24 giờ.

Khi backend không có API danh sách (404), trang quay về cách cũ: tra bằng mã đặt chỗ và số điện thoại.

## Nghiệm thu

[TRV-1.3-04](../requirements/unou-system-features.md#trv-1.3-04)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Tra mã mẫu → xác nhận giữ chỗ → ghi nhận đã thanh toán → trạng thái đổi theo từng bước.
- Ngày 21/12/2026: danh sách mở ở nhóm Chờ xác nhận, số trên menu khớp. UNU-A1B2C3: xác nhận → đã nhận tiền → xếp vào đoàn, tạo đoàn XT-HL3N-1001, số trên menu giảm từ 2 xuống 1.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- UNU-A1B2C3: xác nhận → đã nhận tiền → xếp vào đoàn → tạo đoàn mới với 9 điểm dừng và 2 khách.
- UNU-D4E5F6 cùng ngày đi: xếp vào đúng đoàn đã tạo, không sinh đoàn thứ hai.
- Huỷ UNU-270208-0433: chưa chọn lý do → báo lỗi; có lý do → “Đã huỷ”, kèm lý do.

## Giới hạn và phần cần chốt

- API danh sách giữ chỗ là đề xuất, chỉ backend giả lập có. Backend thật vẫn chỉ tra theo mã và số điện thoại; thẻ tra cứu có đủ các bước, kể cả xếp vào đoàn.
- Xếp vào đoàn nay dùng API có thật (đã đối chiếu mã nguồn ngày 29/12/2026): tạo đoàn nếu ngày đó chưa có, đổi sang `TICKETED`, thêm từng khách. Thiếu khách hoặc điểm dừng thì app báo số còn thiếu. Vé gửi ở màn [Người tham gia](nguoi-tham-gia.md).

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/bookings/page.tsx>). Tham chiếu prototype: `#giu-cho`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
