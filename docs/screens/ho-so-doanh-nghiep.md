# Hồ sơ doanh nghiệp

Xem thông tin, logo, giấy phép và hạn mức doanh nghiệp.

| Route hoặc phạm vi      | Người dùng và quyền | Hiện trạng |
| ----------------------- | ------------------- | ---------- |
| `/organization/profile` | organization:read   | Trang chờ  |

## Luồng sử dụng

Mở từ mục tương ứng trong menu hoặc bằng URL trực tiếp khi đủ quyền.

`PageHeader` hiển thị tiêu đề và mô tả theo locale. `PlaceholderPage` hiển thị `Panel` và `EmptyState` báo đang xây dựng. Chuỗi lấy từ `src/locales/vi.json` và `src/locales/en.json`. Vùng nghiệp vụ chưa gọi API, chưa có dữ liệu bản ghi hay thao tác lưu. Khối dự kiến trong thiết kế gồm `OrgLogo`, `LinkTabs`, `FileDropzone`, `ProgressBar`, `Callout`.

## Nghiệm thu

[ORG-3.1-01](../requirements/unou-system-features.md#org-3.1-01), [ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02), [ORG-3.1-04](../requirements/unou-system-features.md#org-3.1-04), [ORG-3.4-01](../requirements/unou-system-features.md#org-3.4-01), [LINK-07](../requirements/unou-system-features.md#link-07)

Phiên đủ quyền → mở `/organization/profile` → thấy tiêu đề và nội dung đang xây dựng. Phiên thiếu quyền → nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- ORG-3.1-01 — Mở hồ sơ doanh nghiệp → thông tin chung, logo và hotline thuộc đúng đơn vị.
- ORG-3.1-02 — Doanh nghiệp nộp giấy tờ → quản trị duyệt → hồ sơ phản ánh kết quả xác minh.
- ORG-3.1-04 — Cập nhật hồ sơ doanh nghiệp → trang đơn vị trên cổng dùng thông tin cùng nguồn.
- ORG-3.4-01 — Đổi gói dịch vụ → hạn mức hiển thị theo gói áp dụng.
- LINK-07 — Quản trị duyệt giấy tờ → hồ sơ doanh nghiệp phản ánh cùng kết quả.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/organization/profile/page.tsx>). Tham chiếu thiết kế ghi trong repo: `#ho-so`, `/giay-to`, `/han-muc`. Cần xác nhận giấy tờ, đơn vị hạn mức và quyền sửa. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
