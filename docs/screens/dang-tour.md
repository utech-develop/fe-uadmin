# Đăng và sửa tour

Khai báo tour trên một trang rồi gửi duyệt.

| Route hoặc phạm vi                 | Người dùng và quyền | Hiện trạng |
| ---------------------------------- | ------------------- | ---------- |
| `/tours/new`, `/tours/[slug]/edit` | tour:manage         | Đã nối API |

## Luồng sử dụng

Chọn ghép đoàn, tour riêng hoặc cả hai. Nhập điểm đón, mô tả ngắn, ảnh, lịch trình, dịch vụ và chính sách huỷ. Tour riêng có số khách tối thiểu và giá tham khảo. Thêm hoặc xoá ngày cập nhật thời lượng. Cột bên có xem trước và danh sách điều kiện gửi duyệt, bấm từng điều kiện để tới mục tương ứng. Lưu nháp trước khi đủ điều kiện gửi duyệt. Thêm ngày khởi hành ở [chi tiết tour](chi-tiet-tour.md) sau khi lưu.

Đường dẫn tự tạo từ tên khi đăng mới. Khi sửa, đường dẫn giữ nguyên để liên kết đã chia sẻ không hỏng.

## Nghiệm thu

[TRV-1.2-01](../requirements/unou-system-features.md#trv-1.2-01)

Đã kiểm thử ngày 21/12/2026 trên Edge với backend giả lập. Mở tour Hà Nội, thêm ngày, nhập điểm đón, mô tả ngắn và chọn mẫu huỷ. Lưu rồi mở lại trang sửa thấy đúng điểm đón và mô tả.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Backend thật có thể thiếu mô tả và hình thức bán. Khi đó kiểm tra lại trước khi lưu.
- Ảnh là liên kết `https`, chưa tải tệp lên được.
- Chưa thử gửi duyệt trên backend thật. Chưa rõ sửa tour đã đăng có phải duyệt lại không.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/tours/new/page.tsx>). Đã đối chiếu mã nguồn prototype ở `#tour/moi`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
