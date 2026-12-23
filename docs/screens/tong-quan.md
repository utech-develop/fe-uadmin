# Tổng quan

Sự kiện đang chạy, sắp tới và những việc cần xử lý, để mở app là biết phải làm gì.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/`                | overview:read       | Đã nối API |

## Luồng sử dụng

Bốn số liệu đầu trang: đang diễn ra, sắp diễn ra, người tham gia, việc cần xử lý. Khối sự kiện đang chạy hiện tuyến điểm dừng và nút vào thẳng [điểm danh](diem-danh-tai-diem.md).

Việc cần xử lý ghép từ việc trễ hạn, người thiếu thông tin và người chưa được gửi vé. Mỗi dòng dẫn tới đúng chỗ để xử lý.

## Doanh nghiệp bán tour

Công ty có ít nhất một tour và người xem có quyền tour:read, booking:manage thì `/` là tổng quan bán tour, thay cho tổng quan sự kiện:

- Khoảng 7, 30, 90 ngày, so với kỳ liền trước; Xuất báo cáo ra Excel (hiệu quả theo tour).
- Bốn số liệu: doanh thu đã thu, khách đã chốt, tỉ lệ chốt (đã thanh toán trên số giữ chỗ đã có kết quả), lấp đầy 30 ngày tới. Ba số đầu có mức tăng giảm và đường xu hướng.
- Biểu đồ cột theo ngày (theo tuần khi chọn 90 ngày), đường nét đứt là kỳ trước; đổi chỉ số doanh thu, khách, giữ chỗ mới; di chuột xem số; "Xem dạng bảng".
- Cần xử lý: giữ chỗ chờ xác nhận, yêu cầu tour riêng chưa báo giá, hết hạn chuyển khoản hôm nay, tour bị trả lại, ngày đi tuần tới chưa tạo đoàn, ngày đi ít khách.
- Phễu chuyển đổi giữ chỗ, bảng hiệu quả theo tour, lịch khởi hành 30 ngày tới.

Số liệu tính theo ngày tạo giữ chỗ, như prototype. Đã kiểm thử ngày 21/12/2026 với backend giả lập, tài khoản owner: khoảng 30 ngày hiện đủ bốn số, biểu đồ, 5 việc cần xử lý, phễu, bảng 5 tour và lịch khởi hành.

Doanh nghiệp chưa xác minh thấy màn [xác minh](xac-minh-doanh-nghiep.md) thay cho tổng quan.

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

Doanh nghiệp đã xác minh có quyền quản lý tour và giữ chỗ nhưng chưa có tour có thể tạo tour hoặc xem thử báo cáo. Đã kiểm thử trên Edge khi giả lập danh sách tour rỗng. Bấm xem dữ liệu mẫu thấy tour Khám phá Tràng An và thoát được. Không ghi dữ liệu mẫu vào doanh nghiệp.
