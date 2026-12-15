# Điểm danh

Quét mã và ghi nhận người có mặt tại điểm dừng đang diễn ra.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/check-in`        | checkin:update      | Trang chờ  |

## Luồng sử dụng

Mở từ menu Điểm danh hoặc thẻ điểm danh mẫu trên thanh bên.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `OptionCards`, hoặc chuyển thẳng tới điểm dừng đang diễn ra.

## Nghiệm thu

[TRV-1.5-01](../requirements/unou-system-features.md#trv-1.5-01), [TRV-1.5-02](../requirements/unou-system-features.md#trv-1.5-02), [TRV-1.5-03](../requirements/unou-system-features.md#trv-1.5-03)

Phiên đủ quyền → mở `/check-in` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.5-01 — Quét QR hoặc chọn điểm danh tay → bản ghi có mặt gắn đúng người và điểm dừng.
- TRV-1.5-02 — Sau khi điểm danh một phần đoàn → xem người chưa tới → còn đúng người và liên hệ theo quyền.
- TRV-1.5-03 — Đổi trạng thái điểm dừng đang diễn ra → giao diện theo dõi phản ánh thay đổi.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/check-in/page.tsx>). Tham chiếu thiết kế ghi trong repo: menu Điểm danh (mở điểm dừng đang diễn ra). Cần xác nhận chọn điểm dừng, sử dụng camera và xác nhận từ backend. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
