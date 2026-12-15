# Chấm công

Xem bảng công theo tháng và yêu cầu chờ duyệt.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/hr/attendance`   | attendance:read     | Trang chờ  |

## Luồng sử dụng

Mở từ nhóm nhân sự hoặc tab được phép trong `HrLayout`. `/hr` chuyển đến `/hr/staff` theo locale, sau đó áp dụng quyền của trang đích.

`HrLayout` dựng tiêu đề và `LinkTabs`, trang con truyền `withHeader={false}`. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `StatGroup`, `SegmentedControl`, `DataTable`, ô bảng công (2), `ConfirmDialog`.

## Nghiệm thu

[ORG-3.2-03](../requirements/unou-system-features.md#org-3.2-03), [ORG-3.2-04](../requirements/unou-system-features.md#org-3.2-04), [ORG-3.2-05](../requirements/unou-system-features.md#org-3.2-05), [ORG-3.2-06](../requirements/unou-system-features.md#org-3.2-06), [LINK-06](../requirements/unou-system-features.md#link-06)

Phiên đủ quyền → mở `/hr/attendance` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- ORG-3.2-03 — Thực hiện chấm công hôm nay → ghi nhận công cho đúng người và ngày.
- ORG-3.2-04 — Chọn tháng → bảng công hiển thị mã X/H/M/T/P/V cho các ngày tương ứng.
- ORG-3.2-05 — Mở đơn từ và quy định → tra được yêu cầu cùng quy định chấm công áp dụng.
- ORG-3.2-06 — Có giờ điểm danh tour → tính công → bảng công của nhân viên phản ánh ngày đi tour.
- LINK-06 — Chấm điểm danh trong tour → bảng công dùng đúng giờ được ghi nhận.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/hr/attendance/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#cham-cong`, `/bang-cong`, `/don-tu`. Cần xác nhận kỳ công, người duyệt và trạng thái đơn. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
