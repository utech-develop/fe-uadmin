# Cẩm nang du lịch

Soạn và đăng bài viết trên cổng.

| Route hoặc phạm vi                                           | Người dùng và quyền | Hiện trạng |
| ------------------------------------------------------------ | ------------------- | ---------- |
| `/admin/guides`, `/admin/guides/new`, `/admin/guides/[slug]` | system.guide:manage | Đã nối API |

## Luồng sử dụng

Lọc theo chủ đề, tìm theo tên. Bài có ảnh bìa, tóm tắt, nội dung, chủ đề, điểm đến và trạng thái nháp, đăng, ẩn. Đường dẫn tự tạo từ tên bài mới, giữ nguyên khi sửa.

## Nghiệm thu

[TRV-1.1-03](../requirements/unou-system-features.md#trv-1.1-03)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Tạo bài nháp, thiếu trường bắt buộc → báo lỗi.
- Đổi tên bài đang đăng → lưu được, đường dẫn không đổi.

Đã kiểm thử ngày 29/12/2026 trên Chrome với backend thật, chưa có chủ đề nào: mở “Viết bài” → hiện cảnh báo chưa có chủ đề, nút “Lưu” bị khoá.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Bài nháp và bài ẩn không xem lại được vì backend chỉ trả bài đang đăng. Trang có ghi chú.
- Gợi ý tour cuối bài thuộc cổng fe-ucms.
- Backend thật chưa có chủ đề và chưa có API tạo chủ đề, nên chưa lưu được bài nào.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/admin/guides/page.tsx>). Màn này không có trong prototype, được thiết kế thêm. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
