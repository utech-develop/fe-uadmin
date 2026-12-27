# 0016. Doanh nghiệp tự phát hành tour, không qua duyệt

- Trạng thái: Đã chấp nhận
- Ngày: 27/12/2026

## Bối cảnh

App làm theo luồng gửi duyệt: doanh nghiệp gửi tour, quản trị viên duyệt hoặc trả lại. Backend đã bỏ các lệnh `submit` và `admin/{id}/review`. Tour chỉ còn ba trạng thái `DRAFT`, `PUBLISHED`, `HIDDEN`, đổi bằng `publish`, `hide`, `show`. Doanh nghiệp phải đã xác minh thì mới tạo và phát hành được tour.

## Quyết định

- Doanh nghiệp đã xác minh tự phát hành. Nút “Phát hành” chỉ bật khi đủ điều kiện: thông tin chung, 3 ảnh, mỗi ngày có hoạt động, có mục “Bao gồm”. App tự kiểm tra vì backend không kiểm tra nội dung.
- Tour đã phát hành sửa được ngay. Tour tạm ẩn phải hiện lại mới sửa được, theo luật của backend.
- Lưu nháp khi nội dung chưa đủ chỉ lưu thông tin chung, vì backend không nhận nội dung thiếu. Trang báo rõ phần chưa lưu và giữ nguyên form.
- `/admin/tours` thành trang xem “Tour đang đăng”, bỏ form duyệt.

## Hệ quả

Kiểm duyệt dồn về bước xác minh doanh nghiệp. Quản trị viên chưa gỡ được tour vi phạm; muốn chặn phải khoá doanh nghiệp. Yêu cầu TRV-1.2-03 trong danh mục không còn đúng với cách backend chạy.

## Khi nào xem lại

Khi có tour vi phạm lên cổng, hoặc khi backend có lệnh gỡ tour cho quản trị viên.
