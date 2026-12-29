# Xác minh doanh nghiệp

Doanh nghiệp chưa xác minh điền hồ sơ 5 bước để Ovenote duyệt. Trong lúc đó có thể dùng thử với hạn mức nhỏ.

| Route hoặc phạm vi                      | Người dùng và quyền                  | Hiện trạng |
| --------------------------------------- | ------------------------------------ | ---------- |
| `/` khi chưa xác minh                   | organization:read, tài khoản tổ chức | Đã nối API |
| `/verification`, `/verification/[step]` | organization:manage                  | Đã nối API |

## Luồng sử dụng

- **Tổng quan khi chưa xác minh** (`VerificationGate`): lời chào, nhãn trạng thái, 5 bước kèm "Đã xong", nút Bắt đầu/Tiếp tục xác minh, "Tạm bỏ qua, dùng thử trước", số phần đã xong, hạn mức dùng thử và cột "Sau khi xác minh, bạn dùng được".
- **Chờ duyệt**: tiến độ 3 bước (đã gửi, Ovenote kiểm tra, hoạt động), "Dùng thử trong lúc chờ duyệt" (nhớ tới khi tải lại trang, vì hồ sơ đã gửi không lưu thêm được), "Xem hồ sơ đã gửi".
- **Bị trả lại**: thông báo lý do, nút "Sửa hồ sơ và gửi lại".
- **Dùng thử**: tổng quan bình thường, có dải báo trạng thái và nút về trang xác minh.
- **Trang 5 bước**: cột bước bên trái (bước đã xong có dấu tích), form bên phải, thanh nút dính đáy (Để sau/Quay lại, Lưu nháp, Lưu và tiếp tục). Mỗi lần chuyển bước lưu nháp lên server.
  1. Pháp lý: mã số thuế 10 hoặc 13 số, tên theo giấy phép, tên viết tắt, năm thành lập (1950 đến năm nay), quy mô, địa chỉ 2 cấp (34 tỉnh/thành).
  2. Liên hệ: người đại diện, chức vụ, số điện thoại; số, email doanh nghiệp; hotline, website, Facebook, Zalo, giờ làm việc.
  3. Giới thiệu và thanh toán: giới thiệu ≤ 500 ký tự, thế mạnh; tài khoản ngân hàng (điền một ô thì phải đủ ba); thông tin hoá đơn (mặc định giống pháp lý).
  4. Giấy tờ: PDF/JPG/PNG ≤ 4 MB. Bắt buộc giấy đăng ký doanh nghiệp; thêm giấy phép lữ hành nếu loại hình có lữ hành (chưa biết loại hình thì chỉ nhắc, backend chặn khi gửi thiếu). CCCD tuỳ chọn.
  5. Xem lại và gửi: từng phần có nút Sửa, ô xác nhận bắt buộc. Gửi xong về `/` ở trạng thái chờ duyệt, hồ sơ khoá sửa.
- Quản trị viên duyệt ở [Chi tiết tổ chức](chi-tiet-to-chuc.md) như trước; giấy tờ đã gửi thành các dòng giấy tờ chờ duyệt.

## Nghiệm thu

[ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02)

Đã kiểm thử ngày 21/12/2026 trên trình duyệt, với backend giả lập, bằng tài khoản vừa đăng ký:

- Bước 1 bấm Lưu và tiếp tục khi trống → 5 ô báo lỗi, thanh dưới ghi "Còn 5 chỗ cần sửa". Điền đủ → sang bước 2, mô tả ghi giờ lưu nháp, bước 1 có dấu tích.
- Bước 4 bấm tiếp khi chưa có file → hai giấy tờ bắt buộc báo lỗi. Tải 2 file PDF → hiện tên và cỡ file, nút Xoá, Thay file.
- Bước 5 bấm Gửi khi chưa tích xác nhận → báo lỗi. Tích rồi gửi → về `/`, nhãn Chờ xác minh, tiến độ 3 bước.
- Bấm "Dùng thử trong lúc chờ duyệt" → tổng quan sự kiện hiện kèm dải "Hồ sơ đang chờ Ovenote duyệt".

Đã chạy thử ngày 27/12/2026 bằng lệnh gọi thẳng backend giả lập: gửi thiếu giấy phép lữ hành bị từ chối; gửi đủ → chờ duyệt, không sửa được; bị từ chối → lưu nháp mở vòng 2, gửi lại, duyệt → đã xác minh.

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Đi đủ 5 bước với `newcompany`: ô trống, mã số thuế và năm thành lập sai, website sai, thiếu số tài khoản, thiếu giấy tờ, chưa tích xác nhận → đều báo lỗi đúng chỗ.
- Tệp không phải PDF thật → backend từ chối, app hiện lý do.
- Chọn ngân hàng rồi bỏ chọn → sang được bước 4.
- Gửi → chờ duyệt → quản trị viên từ chối có lý do → doanh nghiệp thấy lý do, gửi lại lần 2 → duyệt → “Đã xác minh”.

## Giới hạn và phần cần chốt

- Chưa chạy được trên backend thật: tài khoản doanh nghiệp chưa có `companyId` và kho tệp R2 chưa cấu hình.
- Backend không gửi SMS hay email báo kết quả (đã đối chiếu mã nguồn ngày 29/12/2026), nên trang chỉ nói kết quả hiện tại đây.
- Backend không trả lý do từ chối và không chép thông tin hồ sơ sang doanh nghiệp.
- Đã kiểm thử với newcompany trên Edge. Trước khi dùng thử, menu hiện biểu tượng khoá và mở trực tiếp /events quay về tổng quan. Backend thật phải kiểm tra quyền.
- Hạn mức dùng thử (3 sự kiện, 100 người, 500 SMS) đang là hằng số ở FE, lấy theo prototype; nên lấy từ cài đặt hệ thống.
- Bước 3 không tải logo: backend chỉ nhận giấy tờ. Logo nhập bằng liên kết ở [Hồ sơ doanh nghiệp](ho-so-doanh-nghiep.md).

## Căn cứ

[Mã nguồn](../../src/features/organization/pages/verification-page.tsx), [tổng quan khi chưa xác minh](../../src/features/organization/pages/verification-home.tsx). Tham chiếu prototype: `#xac-minh/<bước>`. [Hợp đồng backend](../api/backend-contract.md#quy-ước-app-tự-đặt) · [Độ phủ FE](../requirements/fe-coverage.md).
