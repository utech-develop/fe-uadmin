# Tìm kiếm

Nhập từ khóa để tìm sự kiện, mã tour hoặc người tham gia.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/search`          | event:read          | Trang chờ  |

## Luồng sử dụng

Từ thanh tìm kiếm của khu vực làm việc. `GlobalSearch` cắt khoảng trắng, giới hạn 100 ký tự và chỉ chuyển đến `/search?q=…` khi từ khóa còn nội dung. Trang kết quả chưa đọc `q`.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `Panel`, `ItemList`, `EmptyState`.

## Nghiệm thu

[FE-EVT-013](../requirements/unou-system-features.md#fe-evt-013)

Phiên đủ quyền → mở `/search` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/search/page.tsx>). Tham chiếu thiết kế ghi trong repo: ô tìm trên thanh đầu trang. Cần xác nhận dịch vụ tìm kiếm và phạm vi kết quả theo quyền. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
