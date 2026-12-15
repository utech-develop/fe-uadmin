# Lịch trình sự kiện

Xem các điểm dừng theo ngày và tiến độ lịch trình của một sự kiện.

| Route dự kiến            | Người dùng và quyền dự kiến | Hiện trạng    |
| ------------------------ | --------------------------- | ------------- |
| `/events/[id]/itinerary` | event:read                  | Chưa có route |

## Luồng sử dụng

Theo hành trình dự kiến, mở từ [Tổng quan sự kiện](chi-tiet-su-kien.md) bằng mã của đối tượng. Màn tiếp theo trong thiết kế gồm [Điểm danh tại điểm dừng](diem-danh-tai-diem.md).

Thiết kế đã được ghi trong repo với các khối `Itinerary`, `ProgressBar`. Chưa có `page.tsx` cho mẫu URL này. Khi proxy cho qua, catch-all dẫn đến [trang 404](khong-tim-thay.md).

## Nghiệm thu

[TRV-1.4-02](../requirements/unou-system-features.md#trv-1.4-02), [TRV-1.5-03](../requirements/unou-system-features.md#trv-1.5-03)

Phiên hợp lệ có quyền với đường dẫn cha → mở URL chi tiết với mã mẫu → hiện 404. Nghiệm thu nghiệp vụ đang chờ triển khai.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.4-02 — Nhập thông tin chung, điểm dừng, thành viên và liên hệ → lưu nháp → mở lại đúng dữ liệu.
- TRV-1.5-03 — Đổi trạng thái điểm dừng đang diễn ra → giao diện theo dõi phản ánh thay đổi.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. Đối chiếu cây route ở [src/app](../../src/app) và [mục lục thiết kế](README.md). Tham chiếu thiết kế ghi trong repo: `#chuong-trinh/<mã>/lich-trinh`. Cần xác nhận danh sách điểm dừng theo ngày và cách tính tiến độ. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
