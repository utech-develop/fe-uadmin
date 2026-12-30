# Chi tiết tổ chức

Duyệt giấy tờ, khoá hoặc mở, đổi hạn mức SMS, xem gói, nhân viên, sự kiện, thanh toán và hoá đơn của một doanh nghiệp.

| Route hoặc phạm vi          | Người dùng và quyền                                            | Hiện trạng |
| --------------------------- | -------------------------------------------------------------- | ---------- |
| `/admin/organizations/[id]` | system.organization:read; duyệt cần system.organization:manage | Đã nối API |

## Luồng sử dụng

Thanh duyệt nằm trên cùng khi hồ sơ đang chờ. “Giấy tờ đã nộp” liệt kê tệp của lần gửi mới nhất, mở ở tab mới; “Hồ sơ doanh nghiệp đã gửi” hiện thông tin doanh nghiệp đã điền. Doanh nghiệp chưa gửi hồ sơ theo mẫu mới thì trang chỉ có khung “Giấy tờ” với các liên kết. Từ chối và khoá phải nêu lý do. Tổ chức đang khoá có khung cảnh báo kèm lý do. Doanh nghiệp đã xác minh có khung “Tour đang đăng trên cổng” với giá từ và chuyến gần nhất, đọc từ trang công khai của doanh nghiệp; không có trang thì khung ẩn đi. Ghi nhận thanh toán và xuất hoá đơn cần `system.billing:manage` và khoá đối soát ở server.

Tổ chức mẫu có dòng báo “Dữ liệu mẫu” dưới tiêu đề; doanh nghiệp thật không có.

## Nghiệm thu

[SYS-4.3-02](../requirements/unou-system-features.md#sys-4.3-02), [ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02), [ORG-3.4-04](../requirements/unou-system-features.md#org-3.4-04), [LINK-07](../requirements/unou-system-features.md#link-07)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Xác minh doanh nghiệp số 2 → trạng thái “Đã xác minh”, giấy tờ thành “Đã duyệt”.
- Từ chối không nhập lý do → bị chặn; có lý do → lưu được.
- Ghi nhận thanh toán và thêm số hoá đơn VAT.

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Mở tổ chức đang khoá → thấy lý do và nút mở khoá.
- Khoá không nhập lý do → bị chặn; có lý do → hiện “Đã khoá”; mở khoá → về trạng thái cũ.
- Đổi hạn mức SMS → số trong khung thông tin đổi theo, có dòng trong nhật ký.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, dữ liệu mẫu:

- Xác minh tổ chức mẫu đang chờ → “Đã xác minh”, giấy tờ thành “Đã duyệt”, chấm báo trên menu mất.
- Đổi hạn mức SMS từ 10.000 thành 3.000 → thẻ thông tin và số còn lại đổi theo.
- Khoá tổ chức có lý do → hiện “Đã khoá”, lý do và nút “Mở khoá”.

Đã kiểm thử ngày 25/12/2026 trên Claude in Chrome, bản build chạy ở `localhost:3002`, đăng nhập quản trị viên bằng backend thật:

- Tổ chức mẫu đang chờ → thấy hai giấy tờ và đủ thông tin đã gửi; tệp trả về là PDF.
- Từ chối không nhập lý do → báo lỗi tại ô; có lý do → gọi `verification/review`, trạng thái “Bị từ chối”, hiện lý do.
- Xác minh → gọi `verification/review`, hồ sơ và giấy tờ thành “Đã duyệt”.
- Doanh nghiệp thật chưa gửi hồ sơ → trang mở bình thường, không có thanh duyệt.

Chưa kiểm thử duyệt một hồ sơ thật: backend chưa có hồ sơ nào được gửi và chưa cấu hình kho tệp.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, trên tổ chức mẫu: mở giấy tờ, xác minh, khoá (thiếu lý do thì báo lỗi), mở khoá, đổi hạn mức SMS từ 2.000 lên 3.000 → trạng thái và số liệu đổi ngay, nhật ký có đủ 4 dòng.

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật: mở tổ chức mẫu → có dòng báo “Dữ liệu mẫu”. Chưa đối chiếu trên doanh nghiệp thật vì backend chưa có.

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Hồ sơ của `newcompany`: từ chối thiếu lý do → báo lỗi; có lý do → “Bị từ chối”; lần gửi thứ 2 → xác minh.
- Xác nhận nhận tiền thiếu mã giao dịch → báo lỗi; có mã → đơn “Đã thanh toán”. Nhập hoá đơn: liên kết `http` → báo lỗi; điền đủ → “Đã xuất”.

## Giới hạn và phần cần chốt

- Khi lần gửi mới nhất đang chờ, app gọi `PATCH verification/review`. Giấy tờ thêm bằng liên kết, không có lần gửi, vẫn dùng `PATCH verification`.
- `GET verification` chưa trả lý do từ chối nên app lấy từ ghi chú của giấy tờ.
- Duyệt xong, backend không chép thông tin đã gửi (mã số thuế, địa chỉ) sang hồ sơ doanh nghiệp.
- Khoá, mở khoá, đổi hạn mức SMS và danh sách sự kiện dùng API đề xuất. Backend trả 404 thì các phần này ẩn đi. Tổ chức mẫu (mã từ 900.000.000) có đủ các phần ở dev và staging ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)).

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/admin/organizations/[id]/page.tsx>). Tham chiếu prototype: `#quan-tri/to-chuc/<mã>`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
