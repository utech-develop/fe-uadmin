# Chi tiết tài khoản hệ thống

Chọn một tài khoản để xem thông tin và xác nhận thao tác quản trị.

| Route dự kiến          | Người dùng và quyền dự kiến | Hiện trạng    |
| ---------------------- | --------------------------- | ------------- |
| `/admin/accounts/[id]` | system.account:read         | Chưa có route |

## Luồng sử dụng

Theo hành trình dự kiến, mở từ [Tài khoản](tai-khoan-he-thong.md) bằng mã của đối tượng.

Thiết kế đã được ghi trong repo với các khối `PageHeader`, `DescriptionList`, `ConfirmDialog`. Chưa có `page.tsx` cho mẫu URL này. Khi proxy cho qua, catch-all dẫn đến [trang 404](khong-tim-thay.md).

## Nghiệm thu

[SYS-4.3-03](../requirements/unou-system-features.md#sys-4.3-03)

Phiên hợp lệ có quyền với đường dẫn cha → mở URL chi tiết với mã mẫu → hiện 404. Nghiệm thu nghiệp vụ đang chờ triển khai.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- SYS-4.3-03 — Tra một tài khoản và sự kiện của nhiều đơn vị → nhìn thấy đúng dữ liệu trong khu vực hệ thống.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. Đối chiếu cây route ở [src/app](../../src/app) và [mục lục thiết kế](README.md). Tham chiếu thiết kế ghi trong repo: `#quan-tri/tai-khoan/<mã>`. Cần xác nhận trường hiển thị và quyền tác động đến tài khoản. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
