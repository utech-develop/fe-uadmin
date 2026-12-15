# Chi tiết nhân viên

Chọn nhân viên trong danh sách để xem hồ sơ của đúng người.

| Route dự kiến    | Người dùng và quyền dự kiến | Hiện trạng    |
| ---------------- | --------------------------- | ------------- |
| `/hr/staff/[id]` | staff:read                  | Chưa có route |

## Luồng sử dụng

Theo hành trình dự kiến, mở từ [Nhân viên](nhan-vien.md) bằng mã của đối tượng.

Thiết kế đã được ghi trong repo với các khối `PageHeader`, `Breadcrumb`, `DescriptionList`. Chưa có `page.tsx` cho mẫu URL này. Khi proxy cho qua, catch-all dẫn đến [trang 404](khong-tim-thay.md).

## Nghiệm thu

[ORG-3.2-02](../requirements/unou-system-features.md#org-3.2-02)

Phiên hợp lệ có quyền với đường dẫn cha → mở URL chi tiết với mã mẫu → hiện 404. Nghiệm thu nghiệp vụ đang chờ triển khai.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- ORG-3.2-02 — Chọn nhân viên → hồ sơ hiển thị việc được giao và công tháng của đúng người.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. Đối chiếu cây route ở [src/app](../../src/app) và [mục lục thiết kế](README.md). Tham chiếu thiết kế ghi trong repo: `#nhan-vien/<mã>`. Cần xác nhận trường hồ sơ và quyền xem chi tiết. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
