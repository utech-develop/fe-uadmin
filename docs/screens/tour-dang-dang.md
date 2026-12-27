# Tour đang đăng

Quản trị viên xem tour của mọi doanh nghiệp đang hiện trên cổng.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/admin/tours`     | system.tour:review  | Đã nối API |

## Luồng sử dụng

Danh sách tour đang đăng, tìm theo tên hoặc nơi khởi hành. Doanh nghiệp tự phát hành nên không có bước duyệt ([ADR 0016](../decisions/0016-phat-hanh-tour-khong-duyet.md)).

## Nghiệm thu

[TRV-1.2-03](../requirements/unou-system-features.md#trv-1.2-03)

Đã kiểm thử ngày 27/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật: mở trang → hiện “Chưa có tour nào đang đăng” vì backend chưa có tour nào.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Quản trị viên chưa gỡ được tour vi phạm vì backend không có lệnh này.

## Căn cứ

[Mã nguồn](../../src/features/tours/pages/published-tours-page.tsx). Màn này không có trong prototype, được thiết kế thêm. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
