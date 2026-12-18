# Đăng và sửa tour

Khai báo tour theo từng bước rồi gửi duyệt.

| Route hoặc phạm vi                 | Người dùng và quyền | Hiện trạng |
| ---------------------------------- | ------------------- | ---------- |
| `/tours/new`, `/tours/[slug]/edit` | tour:manage         | Đã nối API |

## Luồng sử dụng

Bốn bước khi đăng: thông tin, lịch trình theo ngày và giờ, ảnh và dịch vụ, ngày khởi hành. Có thể lưu nháp hoặc gửi duyệt. Khi sửa chỉ có ba bước đầu, ngày khởi hành sửa ở [chi tiết tour](chi-tiet-tour.md).

Đường dẫn tự tạo từ tên khi đăng mới. Khi sửa, đường dẫn giữ nguyên để liên kết đã chia sẻ không hỏng.

## Nghiệm thu

[TRV-1.2-01](../requirements/unou-system-features.md#trv-1.2-01)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Đi hết các bước khi đăng mới.
- Sửa tên một tour đang đăng rồi lưu → tên mới hiện ở trang chi tiết.
- Đổi tên tour đã có → đường dẫn giữ nguyên.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Backend không trả lại phần giới thiệu và loại tour, nên form sửa cảnh báo phải nhập lại.
- Ảnh là liên kết `https`, chưa tải tệp lên được.
- Chưa thử gửi duyệt trên backend thật. Chưa rõ sửa tour đã đăng có phải duyệt lại không.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/tours/new/page.tsx>). Màn này không có trong prototype, được thiết kế thêm. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
