# Tạo sự kiện

Khai báo thông tin, lịch trình, người tham gia và người phụ trách để tạo sự kiện.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/events/new`      | event:create        | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `Stepper`, `OptionCards`, `PickCards`, `FileDropzone`, `ActionBar`.

## Nghiệm thu

[TRV-1.4-02](../requirements/unou-system-features.md#trv-1.4-02)

Phiên đủ quyền → mở `/events/new` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.4-02 — Nhập thông tin chung, điểm dừng, thành viên và liên hệ → lưu nháp → mở lại đúng dữ liệu.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/events/new/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#tao-chuong-trinh`. Cần xác nhận trường bắt buộc, thứ tự bước và hợp đồng lưu. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
