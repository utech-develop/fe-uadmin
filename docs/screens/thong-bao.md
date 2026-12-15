# Thông báo

Soạn, hẹn giờ và theo dõi thông báo đến người tham gia.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/notifications`   | notification:read   | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `ChipGroup`, `ItemList`, `LoadMore`.

## Nghiệm thu

[TRV-1.5-04](../requirements/unou-system-features.md#trv-1.5-04), [SYS-4.2-03](../requirements/unou-system-features.md#sys-4.2-03), [LINK-03](../requirements/unou-system-features.md#link-03)

Phiên đủ quyền → mở `/notifications` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.5-04 — Đến giờ cần nhắc → gửi nhắc trước giờ hoặc nhắc riêng → đúng nhóm người nhận.
- SYS-4.2-03 — Gửi SMS qua hàng đợi → theo dõi kết quả và đối chiếu hạn mức của đúng doanh nghiệp.
- LINK-03 — Có người chưa điểm danh → nhắc → dịch vụ thông báo nhận đúng đối tượng.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/notifications/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#thong-bao`. Cần xác nhận kênh gửi, lịch và trạng thái giao nhận. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
