# Tổng quan

Sự kiện đang chạy, sắp tới và những việc cần xử lý, để mở app là biết phải làm gì.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/`                | overview:read       | Đã nối API |

## Luồng sử dụng

Bốn số liệu đầu trang: đang diễn ra, sắp diễn ra, người tham gia, việc cần xử lý. Khối sự kiện đang chạy hiện tuyến điểm dừng và nút vào thẳng [điểm danh](diem-danh-tai-diem.md).

Việc cần xử lý ghép từ việc trễ hạn, người thiếu thông tin và người chưa được gửi vé. Mỗi dòng dẫn tới đúng chỗ để xử lý.

## Nghiệm thu

[TRV-1.4-01](../requirements/unou-system-features.md#trv-1.4-01)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Vai trò chủ doanh nghiệp, hướng dẫn viên và cá nhân → mở `/` → mỗi vai trò thấy số liệu của mình; tài khoản cá nhân không thấy phần doanh nghiệp.
- Backend thật chưa có dữ liệu → mở `/` → hiện trạng thái rỗng kèm nút tạo sự kiện đầu tiên.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Số liệu tính ở trình duyệt từ danh sách sự kiện, vì backend chưa có API tổng hợp.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/page.tsx>). Tham chiếu prototype: `#tong-quan`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
