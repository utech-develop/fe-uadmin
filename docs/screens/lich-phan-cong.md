# Lịch phân công

Tra người phụ trách sự kiện theo ngày.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/hr/schedule`     | schedule:read       | Trang chờ  |

## Luồng sử dụng

Mở từ nhóm nhân sự hoặc tab được phép trong `HrLayout`. `/hr` chuyển đến `/hr/staff` theo locale, sau đó áp dụng quyền của trang đích.

`HrLayout` dựng tiêu đề và `LinkTabs`, trang con truyền `withHeader={false}`. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `Toolbar`, `Table`, `PickCards`.

## Nghiệm thu

[ORG-3.3-01](../requirements/unou-system-features.md#org-3.3-01), [ORG-3.3-02](../requirements/unou-system-features.md#org-3.3-02), [LINK-02](../requirements/unou-system-features.md#link-02)

Phiên đủ quyền → mở `/hr/schedule` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- ORG-3.3-01 — Chọn ngày → xem ai đã bận và sự kiện được giao.
- ORG-3.3-02 — Giao việc trùng thời gian → nhận cảnh báo trùng lịch.
- LINK-02 — Chọn nhân viên để giao hạng mục → hạng mục tham chiếu đúng nhân viên trong tổ chức.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/hr/schedule/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#lich-phan-cong`. Cần xác nhận nguồn phân công và quy tắc trùng lịch. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
