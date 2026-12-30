# 0013. Dữ liệu mẫu cho khu quản trị hệ thống khi backend chưa có API

> Quyết định này đã được thay thế bởi [ADR 0018](0018-no-frontend-mock-data.md). Nội dung dưới đây ghi lại quyết định cũ.

## Bối cảnh

Các màn của vai trò Quản trị hệ thống dùng API đề xuất `admin/*`. Backend thật trả 404, nên quản trị viên đăng nhập thật chỉ thấy “Màn này chưa dùng được”. Backend giả lập (`mock-api/`) có đủ phần trả lời nhưng chỉ chạy với `pnpm dev:mock` và tài khoản mẫu.

## Quyết định

Ở dev và staging, BFF trả dữ liệu mẫu khi backend trả 404 cho endpoint `admin/*` không có mã trong đường dẫn. Phần này nằm trong `src/shared/api/sample-admin.server.ts` và dùng lại `mock-api/router.mjs`, chạy ngay trong tiến trình Next.

- Chỉ áp dụng cho quản trị viên đăng nhập bằng backend thật, và không bao giờ khi `APP_ENV=production`.
- BFF luôn gọi backend trước. Backend có endpoint nào thì endpoint đó tự chuyển sang dữ liệu thật, không cần sửa code.
- Mã của bản ghi mẫu bắt đầu từ 900.000.000. Yêu cầu có mã này chỉ dữ liệu mẫu trả lời, không gửi sang backend. Mã nhỏ hơn thuộc về backend, 404 giữ nguyên.
- Doanh nghiệp thật đang chờ duyệt vẫn đứng đầu danh sách tổ chức, trước các tổ chức mẫu.
- Thay đổi trên bản ghi mẫu nằm trong bộ nhớ, mất khi khởi động lại server.
- Phản hồi có dữ liệu mẫu kèm header `X-Sample-Data`. Màn đọc phản hồi đó hiện dòng báo “Dữ liệu mẫu” (`SampleDataNotice`); backend tự trả lời thì dòng báo mất (bổ sung 29/12/2026).

## Hệ quả

- Số liệu ở tổng quan, nhật ký và cài đặt trong dev, staging là số mẫu. Lưu cài đặt không ảnh hưởng hệ thống thật.
- `src/shared/api/sample-admin.server.ts` là file duy nhất trong `src` import `mock-api`. Bản build vẫn chứa mã này nhưng production không chạy tới.
- Trên staging nhiều tiến trình, mỗi tiến trình giữ một bản dữ liệu mẫu riêng.

## Khi nào xem lại

Khi backend có đủ endpoint `admin/*`: xoá `sample-admin.server.ts`, `sample-data.ts`, `SampleDataNotice` và nhánh gọi chúng trong `bff.server.ts`, `client.ts`.
