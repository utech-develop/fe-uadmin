# Tổ chức

Tra, duyệt và thêm tổ chức.

| Route hoặc phạm vi     | Người dùng và quyền      | Hiện trạng |
| ---------------------- | ------------------------ | ---------- |
| `/admin/organizations` | system.organization:read | Một phần   |

## Luồng sử dụng

Danh sách mọi tổ chức với chủ tài khoản, số thành viên, số sự kiện và trạng thái. Lọc theo đang hoạt động, chờ duyệt, chưa xác minh, đã khoá; tìm theo tên, mã số thuế. “Thêm tổ chức” tạo tổ chức được duyệt ngay và mời chủ tài khoản. Số hồ sơ chờ duyệt hiện trên menu.

Danh sách và nút thêm dùng API đề xuất. Ở dev và staging, backend trả 404 thì tổ chức mẫu hiện sau các doanh nghiệp thật đang chờ duyệt ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)). Ở production màn hiện danh sách chờ duyệt và ô mở bằng mã số.

Khi danh sách có tổ chức mẫu, dưới tiêu đề có dòng báo “Dữ liệu mẫu”, ghi rõ doanh nghiệp thật đang chờ duyệt cũng nằm trong danh sách.

## Nghiệm thu

[SYS-4.3-02](../requirements/unou-system-features.md#sys-4.3-02), [ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02), [LINK-07](../requirements/unou-system-features.md#link-07)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở danh sách chờ duyệt → mở hồ sơ.
- Backend thật chưa có dữ liệu → hiện trạng thái rỗng.

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Mở danh sách → đủ năm tổ chức mẫu và số đếm từng nhóm.
- Thêm tổ chức thiếu thông tin → báo bốn lỗi; trùng mã số thuế → báo tại ô; nhập đúng → mở trang chi tiết.
- Giả lập API trả 404 → hiện danh sách chờ duyệt và ô mở bằng mã số.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, dữ liệu mẫu:

- Mở danh sách → 11 tổ chức, đúng số đếm từng nhóm.
- Thêm tổ chức → mở trang chi tiết, trạng thái “Đã xác minh”.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật: mở danh sách → có dòng báo “Dữ liệu mẫu”, bản tiếng Anh cũng có.

## Giới hạn và phần cần chốt

- Backend thật chưa có API liệt kê và thêm doanh nghiệp.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/admin/organizations/page.tsx>). Tham chiếu prototype: `#quan-tri/to-chuc`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
