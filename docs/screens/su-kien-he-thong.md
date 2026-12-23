# Sự kiện toàn hệ thống

Tra sự kiện của mọi tổ chức và cá nhân, chỉ xem.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng  |
| ------------------ | ------------------- | ----------- |
| `/admin/events`    | system.event:read   | API đề xuất |

## Luồng sử dụng

Lọc theo đang diễn ra, sắp diễn ra, đã kết thúc. Tìm theo tên, mã, chủ sự kiện. Cột “Thuộc về” mở tổ chức hoặc tài khoản sở hữu. Quản trị viên không sửa nội dung của khách hàng.

## Nghiệm thu

[SYS-4.3-03](../requirements/unou-system-features.md#sys-4.3-03)

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Mở danh sách → thấy sự kiện của nhiều tổ chức và cá nhân, mới nhất trước, đúng số đếm từng nhóm.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, dữ liệu mẫu:

- Mở danh sách → 14 sự kiện; sự kiện sắp diễn ra hiện “Còn N ngày”, từ 2 ngày trở xuống đổi màu cảnh báo.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- API là đề xuất. Ở dev và staging, backend trả 404 thì BFF trả dữ liệu mẫu ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)). Ở production màn hiện “Màn này chưa dùng được”.

## Căn cứ

[Mã nguồn](../../src/features/system/pages/events-page.tsx). Tham chiếu prototype: `#quan-tri/chuong-trinh`. [Hợp đồng backend](../api/backend-contract.md#api-đề-xuất) · [Độ phủ FE](../requirements/fe-coverage.md).
