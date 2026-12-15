# Chi tiết tổ chức

Chọn tổ chức để xem thông tin và xác nhận thao tác quản trị.

| Route dự kiến               | Người dùng và quyền dự kiến | Hiện trạng    |
| --------------------------- | --------------------------- | ------------- |
| `/admin/organizations/[id]` | system.organization:read    | Chưa có route |

## Luồng sử dụng

Theo hành trình dự kiến, mở từ [Tổ chức](to-chuc.md) bằng mã của đối tượng.

Thiết kế đã được ghi trong repo với các khối `PageHeader`, `DescriptionList`, `ConfirmDialog`. Chưa có `page.tsx` cho mẫu URL này. Khi proxy cho qua, catch-all dẫn đến [trang 404](khong-tim-thay.md).

## Nghiệm thu

[SYS-4.3-02](../requirements/unou-system-features.md#sys-4.3-02)

Phiên hợp lệ có quyền với đường dẫn cha → mở URL chi tiết với mã mẫu → hiện 404. Nghiệm thu nghiệp vụ đang chờ triển khai.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- SYS-4.3-02 — Duyệt, khóa rồi mở lại doanh nghiệp theo quyền → hồ sơ và trạng thái phản ánh từng thao tác.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. Đối chiếu cây route ở [src/app](../../src/app) và [mục lục thiết kế](README.md). Tham chiếu thiết kế ghi trong repo: `#quan-tri/to-chuc/<mã>`. Cần xác nhận thao tác quản trị theo trạng thái tổ chức. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
