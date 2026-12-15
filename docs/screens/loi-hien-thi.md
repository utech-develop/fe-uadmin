# Lỗi khi hiển thị

Khi render lỗi, có thể yêu cầu thử lại.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng      |
| ------------------ | ------------------- | --------------- |
| Theo trang đang mở | Người đang mở trang | Đã có giao diện |

## Luồng sử dụng

Boundary theo locale được kích hoạt khi render lỗi, tại URL đang truy cập. Không có route `/500` riêng.

`StatusPage` hiển thị 500, mô tả và `digest` nếu có. Nút thử lại gọi `retry()`, nút về tổng quan dẫn tới `/`. Nếu layout gốc lỗi, `src/app/global-error.tsx` tự dựng HTML song ngữ với một nút thử lại, không cần provider.

## Nghiệm thu

[FE-NAV-003](../requirements/unou-system-features.md#fe-nav-003)

Có lỗi render ở trang con → mở trang → thấy lựa chọn thử lại hoặc về tổng quan. Layout gốc lỗi → thấy nút thử lại song ngữ. Chưa gây lỗi trực tiếp để kiểm thử.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](../../src/app/[locale]/error.tsx). Việc phục hồi phụ thuộc nguyên nhân lỗi. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
