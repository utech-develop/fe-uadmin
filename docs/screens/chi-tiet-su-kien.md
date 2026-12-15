# Tổng quan sự kiện

Chọn một mã sự kiện và xem thông tin, tuyến cùng số liệu của riêng sự kiện đó.

| Route dự kiến  | Người dùng và quyền dự kiến | Hiện trạng    |
| -------------- | --------------------------- | ------------- |
| `/events/[id]` | event:read                  | Chưa có route |

## Luồng sử dụng

Theo hành trình dự kiến, mở từ [Sự kiện](su-kien.md) bằng mã của đối tượng. Màn tiếp theo trong thiết kế gồm [Lịch trình sự kiện](lich-trinh.md), [Người tham gia](nguoi-tham-gia.md), [Giai đoạn sự kiện](giai-doan.md), [Thông báo của sự kiện](thong-bao-su-kien.md).

Thiết kế đã được ghi trong repo với các khối `PageHeader`, `LinkTabs`, `RouteProgress`, `StatGroup`, `DescriptionList`. Chưa có `page.tsx` cho mẫu URL này. Khi proxy cho qua, catch-all dẫn đến [trang 404](khong-tim-thay.md).

## Nghiệm thu

[TRV-1.4-01](../requirements/unou-system-features.md#trv-1.4-01), [TRV-1.5-03](../requirements/unou-system-features.md#trv-1.5-03)

Phiên hợp lệ có quyền với đường dẫn cha → mở URL chi tiết với mã mẫu → hiện 404. Nghiệm thu nghiệp vụ đang chờ triển khai.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.4-01 — Có sự kiện đang chạy và sắp đi → mở tổng quan → phân biệt được hai nhóm và các việc chờ xử lý.
- TRV-1.5-03 — Đổi trạng thái điểm dừng đang diễn ra → giao diện theo dõi phản ánh thay đổi.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. Đối chiếu cây route ở [src/app](../../src/app) và [mục lục thiết kế](README.md). Tham chiếu thiết kế ghi trong repo: `#chuong-trinh/<mã>/tong-quan`. Cần xác nhận các chỉ số và cách xử lý mã sự kiện thiếu. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
