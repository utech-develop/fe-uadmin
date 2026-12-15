# Thông báo của sự kiện

Xem các thông báo thuộc một sự kiện.

| Route dự kiến                | Người dùng và quyền dự kiến | Hiện trạng    |
| ---------------------------- | --------------------------- | ------------- |
| `/events/[id]/notifications` | notification:read           | Chưa có route |

## Luồng sử dụng

Theo hành trình dự kiến, mở từ [Tổng quan sự kiện](chi-tiet-su-kien.md) bằng mã của đối tượng.

Thiết kế đã được ghi trong repo với các khối `ItemList`, `Dialog`, `OptionCards`. Chưa có `page.tsx` cho mẫu URL này. Khi proxy cho qua, catch-all dẫn đến [trang 404](khong-tim-thay.md).

## Nghiệm thu

[TRV-1.5-04](../requirements/unou-system-features.md#trv-1.5-04), [LINK-03](../requirements/unou-system-features.md#link-03)

Phiên hợp lệ có quyền với đường dẫn cha → mở URL chi tiết với mã mẫu → hiện 404. Nghiệm thu nghiệp vụ đang chờ triển khai.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.5-04 — Đến giờ cần nhắc → gửi nhắc trước giờ hoặc nhắc riêng → đúng nhóm người nhận.
- LINK-03 — Có người chưa điểm danh → nhắc → dịch vụ thông báo nhận đúng đối tượng.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. Đối chiếu cây route ở [src/app](../../src/app) và [mục lục thiết kế](README.md). Tham chiếu thiết kế ghi trong repo: `#chuong-trinh/<mã>/thong-bao`. Cần xác nhận đối tượng nhận và quyền gửi. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
