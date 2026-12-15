# Tổ chức

Tra danh sách tổ chức và theo dõi trạng thái duyệt hoặc khóa.

| Route hoặc phạm vi     | Người dùng và quyền      | Hiện trạng |
| ---------------------- | ------------------------ | ---------- |
| `/admin/organizations` | system.organization:read | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền. Màn tiếp theo trong thiết kế gồm [Chi tiết tổ chức](chi-tiet-to-chuc.md).

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `Toolbar`, `SegmentedControl`, `DataTable`, `OrgLogo`.

## Nghiệm thu

[SYS-4.3-02](../requirements/unou-system-features.md#sys-4.3-02), [ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02), [LINK-07](../requirements/unou-system-features.md#link-07)

Phiên đủ quyền → mở `/admin/organizations` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- SYS-4.3-02 — Duyệt, khóa rồi mở lại doanh nghiệp theo quyền → hồ sơ và trạng thái phản ánh từng thao tác.
- ORG-3.1-02 — Doanh nghiệp nộp giấy tờ → quản trị duyệt → hồ sơ phản ánh kết quả xác minh.
- LINK-07 — Quản trị duyệt giấy tờ → hồ sơ doanh nghiệp phản ánh cùng kết quả.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/admin/organizations/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#quan-tri/to-chuc`. Cần xác nhận trạng thái duyệt và tác động khi khóa. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
