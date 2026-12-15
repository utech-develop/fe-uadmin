# Giai đoạn sự kiện

Xem các giai đoạn và người phụ trách của sự kiện đã chọn.

| Route dự kiến         | Người dùng và quyền dự kiến | Hiện trạng    |
| --------------------- | --------------------------- | ------------- |
| `/events/[id]/phases` | event:read                  | Chưa có route |

## Luồng sử dụng

Theo hành trình dự kiến, mở từ [Tổng quan sự kiện](chi-tiet-su-kien.md) bằng mã của đối tượng.

Thiết kế đã được ghi trong repo với các khối `StackedBar`, `Panel`, `Person`. Chưa có `page.tsx` cho mẫu URL này. Khi proxy cho qua, catch-all dẫn đến [trang 404](khong-tim-thay.md).

## Nghiệm thu

[TRV-1.4-03](../requirements/unou-system-features.md#trv-1.4-03), [LINK-02](../requirements/unou-system-features.md#link-02)

Phiên hợp lệ có quyền với đường dẫn cha → mở URL chi tiết với mã mẫu → hiện 404. Nghiệm thu nghiệp vụ đang chờ triển khai.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.4-03 — Giao một hạng mục cho nhân viên → xem lại giai đoạn → nhận biết người phụ trách và mục trễ hạn.
- LINK-02 — Chọn nhân viên để giao hạng mục → hạng mục tham chiếu đúng nhân viên trong tổ chức.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. Đối chiếu cây route ở [src/app](../../src/app) và [mục lục thiết kế](README.md). Tham chiếu thiết kế ghi trong repo: `#chuong-trinh/<mã>/giai-doan`. Cần xác nhận trạng thái giai đoạn và người phụ trách. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
