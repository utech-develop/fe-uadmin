# Đăng và sửa tour

Khai báo tour trên một trang rồi phát hành.

| Route hoặc phạm vi                 | Người dùng và quyền | Hiện trạng |
| ---------------------------------- | ------------------- | ---------- |
| `/tours/new`, `/tours/[slug]/edit` | tour:manage         | Đã nối API |

## Luồng sử dụng

Chọn ghép đoàn, tour riêng hoặc cả hai. Nhập mã tour, điểm đón, mô tả ngắn, tải ảnh JPG hoặc PNG (tối đa 4 MB mỗi ảnh), nhập lịch trình, dịch vụ và chính sách huỷ. Tour riêng có số khách tối thiểu và giá tham khảo. Thêm hoặc xoá ngày cập nhật thời lượng. Cột bên có xem trước và danh sách điều kiện phát hành, bấm từng điều kiện để tới mục tương ứng. Lưu nháp được trước khi đủ điều kiện: khi thiếu ảnh, lịch trình hoặc mục “Bao gồm” thì chỉ lưu thông tin chung, trang báo phần chưa lưu và giữ nguyên form. Đủ điều kiện thì “Phát hành” đưa tour lên cổng ngay ([ADR 0016](../decisions/0016-phat-hanh-tour-khong-duyet.md)). Thêm ngày khởi hành ở [chi tiết tour](chi-tiet-tour.md) sau khi lưu.

Đường dẫn tự tạo từ tên khi đăng mới. Khi sửa, đường dẫn giữ nguyên để liên kết đã chia sẻ không hỏng.

## Nghiệm thu

[TRV-1.2-01](../requirements/unou-system-features.md#trv-1.2-01)

Đã kiểm thử ngày 21/12/2026 trên Edge với backend giả lập. Mở tour Hà Nội, thêm ngày, nhập điểm đón, mô tả ngắn và chọn mẫu huỷ. Lưu rồi mở lại trang sửa thấy đúng điểm đón và mô tả.

Đã chạy thử ngày 27/12/2026 bằng lệnh gọi thẳng backend giả lập: tạo tour, tải 3 ảnh, lưu nội dung → thành công; nội dung không có ảnh hoặc tour riêng thiếu số khách tối thiểu bị từ chối.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Lưu trống → báo lỗi từng ô. Tải 3 ảnh PNG, thêm ngày và hoạt động, chọn mẫu chính sách huỷ → lưu nháp, mở trang chi tiết đủ nội dung.
- Chọn mẫu chính sách huỷ hoặc để đường dẫn tự tạo từ tên → lỗi ở ô đó hết ngay.
- Mở lại trang sửa của tour vừa tạo → còn đủ mã, mô tả, chính sách; thêm điểm đón → lưu được.

## Giới hạn và phần cần chốt

- Backend chưa trả lại mã tour, giới thiệu, mô tả ngắn, điểm đón và hình thức bán. Khi sửa tour không vừa tạo trong phiên, trang cảnh báo phải nhập lại.
- Chưa chạy được trên backend thật: tài khoản doanh nghiệp chưa có `companyId` và kho tệp R2 chưa cấu hình.
- Ảnh là liên kết của tour cũ không giữ lại được khi sửa, vì backend chỉ nhận tệp đã tải lên.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/tours/new/page.tsx>). Đã đối chiếu mã nguồn prototype ở `#tour/moi`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
