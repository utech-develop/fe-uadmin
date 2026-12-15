# Điểm danh tại điểm dừng

Ghi nhận sự có mặt của người tham gia tại điểm dừng đã chọn.

| Route dự kiến                     | Người dùng và quyền dự kiến | Hiện trạng    |
| --------------------------------- | --------------------------- | ------------- |
| `/events/[id]/itinerary/[stopId]` | checkin:update              | Chưa có route |

## Luồng sử dụng

Theo hành trình dự kiến, mở từ [Lịch trình sự kiện](lich-trinh.md) bằng mã của đối tượng.

Thiết kế đã được ghi trong repo với các khối `QrCode`, `SegmentedControl`, `PhoneLink`, `LoadMore`. Chưa có `page.tsx` cho mẫu URL này. Khi proxy cho qua, catch-all dẫn đến [trang 404](khong-tim-thay.md).

Trong prototype đã xem ngày 15/12/2026, người điều hành có thể tìm người và chọn nhóm trạng thái tất cả, chưa có mặt, đã có mặt hoặc vắng có phép. Bảng thể hiện nhóm, ghi chú, cách điểm danh và thao tác theo từng người. Hai nhãn thao tác quan sát được là “Có mặt” và “Bỏ điểm danh”. Chưa kiểm thử thay đổi trạng thái trong prototype.

## Nghiệm thu

[TRV-1.5-01](../requirements/unou-system-features.md#trv-1.5-01), [TRV-1.5-02](../requirements/unou-system-features.md#trv-1.5-02), [TRV-1.5-03](../requirements/unou-system-features.md#trv-1.5-03)

Phiên hợp lệ có quyền với đường dẫn cha → mở URL chi tiết với mã mẫu → hiện 404. Nghiệm thu nghiệp vụ đang chờ triển khai.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- TRV-1.5-01 — Quét QR hoặc chọn điểm danh tay → bản ghi có mặt gắn đúng người và điểm dừng.
- TRV-1.5-02 — Sau khi điểm danh một phần đoàn → xem người chưa tới → còn đúng người và liên hệ theo quyền.
- TRV-1.5-03 — Đổi trạng thái điểm dừng đang diễn ra → giao diện theo dõi phản ánh thay đổi.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. Đối chiếu cây route ở [src/app](../../src/app) và [mục lục thiết kế](README.md). Tham chiếu thiết kế ghi trong repo: `#chuong-trinh/<mã>/diem-danh/<điểm>`. Cần xác nhận hiệu lực QR, quyền ghi và xử lý quét lặp. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
