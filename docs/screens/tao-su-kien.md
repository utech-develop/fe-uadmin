# Tạo sự kiện

Tạo sự kiện qua bốn bước: thông tin chung, lịch trình, người tham gia, liên hệ.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/events/new`      | event:create        | Đã nối API |

## Luồng sử dụng

Sự kiện loại tour có thể lấy sẵn thông tin từ một ngày khởi hành. Người tham gia thêm tay hoặc nhập Excel. Mỗi bước kiểm tra xong mới sang bước sau.

Khi lưu, app tạo sự kiện trước rồi thêm điểm dừng và từng người, vì backend không có lệnh tạo trọn gói. Dòng nào lỗi được báo tên để thêm lại.

## Nghiệm thu

[TRV-1.4-02](../requirements/unou-system-features.md#trv-1.4-02)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Chọn ngày khởi hành của tour đã đăng → thêm điểm dừng → thêm một người bằng tay → nhập Excel từ tệp mẫu → chọn người phụ trách → tạo được sự kiện và chuyển tới trang chi tiết.
- Điền bước 1 → bấm “Lưu nháp” ở bước 2 → sự kiện được tạo và mở trang chi tiết.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Để trống bước 1 → báo lỗi. Chọn tour và ngày đi → điền sẵn tên, giờ; thêm điểm dừng, thêm một người, chọn người phụ trách → tạo được sự kiện.

## Giới hạn và phần cần chốt

- “Lưu nháp” ở các bước giữa tạo luôn sự kiện với phần đã nhập để bổ sung sau. Backend chưa cho sửa thông tin chung, nên hãy kiểm tra tên và thời gian trước khi lưu.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/events/new/page.tsx>). Tham chiếu prototype: `#tao-chuong-trinh`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
