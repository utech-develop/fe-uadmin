# Người tham gia

Xem danh sách người tham gia của đúng sự kiện và nhập danh sách từ tệp.

| Route dự kiến               | Người dùng và quyền dự kiến | Hiện trạng    |
| --------------------------- | --------------------------- | ------------- |
| `/events/[id]/participants` | event:read                  | Chưa có route |

## Luồng sử dụng

Theo hành trình dự kiến, mở từ [Tổng quan sự kiện](chi-tiet-su-kien.md) bằng mã của đối tượng.

Thiết kế đã được ghi trong repo với các khối `DataTable`, `FileDropzone`, `Dialog`. Chưa có `page.tsx` cho mẫu URL này. Khi proxy cho qua, catch-all dẫn đến [trang 404](khong-tim-thay.md).

## Nghiệm thu

[TRV-1.4-04](../requirements/unou-system-features.md#trv-1.4-04)

Phiên hợp lệ có quyền với đường dẫn cha → mở URL chi tiết với mã mẫu → hiện 404. Nghiệm thu nghiệp vụ đang chờ triển khai.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.4-04 — Thêm tay hoặc nhập Excel → lọc người thiếu thông tin → có thể phát vé QR theo người tham gia.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. Đối chiếu cây route ở [src/app](../../src/app) và [mục lục thiết kế](README.md). Tham chiếu thiết kế ghi trong repo: `#chuong-trinh/<mã>/nguoi-tham-gia`. Cần xác nhận định dạng tệp nhập và kết quả từng dòng. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
