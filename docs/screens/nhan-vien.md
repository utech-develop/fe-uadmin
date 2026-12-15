# Nhân viên

Tra nhân viên, hướng dẫn viên, vai trò và tài khoản tương ứng.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/hr/staff`        | staff:read          | Trang chờ  |

## Luồng sử dụng

Mở từ nhóm nhân sự hoặc tab được phép trong `HrLayout`. `/hr` chuyển đến `/hr/staff` theo locale, sau đó áp dụng quyền của trang đích. Màn tiếp theo trong thiết kế gồm [Chi tiết nhân viên](chi-tiet-nhan-vien.md).

`HrLayout` dựng tiêu đề và `LinkTabs`, trang con truyền `withHeader={false}`. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `Toolbar`, `DataTable`, `Person`, `PhoneLink`.

## Nghiệm thu

[ORG-3.2-01](../requirements/unou-system-features.md#org-3.2-01)

Phiên đủ quyền → mở `/hr/staff` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- ORG-3.2-01 — Mời hoặc nhập nhân viên từ Excel → tra danh sách → kiểm tra được đổi quyền, tạm nghỉ và khóa theo thẩm quyền.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/hr/staff/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#nhan-vien`. Cần xác nhận nguồn danh sách và quyền xem liên hệ. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
