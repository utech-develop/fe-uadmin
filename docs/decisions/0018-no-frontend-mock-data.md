# 0018. FE chỉ dùng dữ liệu backend thật

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-29

## Bối cảnh

Các luồng trong FE từng có tài khoản giả, backend giả lập, fallback dữ liệu quản trị khi backend trả 404 và màn xem trước báo cáo tour. Những dữ liệu này khiến kết quả trên giao diện không phản ánh dữ liệu backend thật.

## Quyết định

Gỡ các nguồn dữ liệu giả khỏi luồng ứng dụng. Đăng nhập và BFF chỉ dùng phiên, định danh và phản hồi từ backend. Khi backend chưa hỗ trợ endpoint hoặc trả lỗi, FE hiển thị trạng thái tương ứng thay vì tự tạo dữ liệu.

## Hệ quả

- Xoá `mock-api/`, `src/mock-data/`, tài khoản mẫu và các fallback dữ liệu nghiệp vụ.
- Bỏ lệnh `dev:mock`, biến môi trường ánh xạ tài khoản mẫu, và các trang chỉ hoạt động bằng dữ liệu trong bộ nhớ.
- Màn có API đề xuất vẫn gọi backend; khi endpoint chưa có, người dùng thấy lỗi backend.
- Dữ liệu minh hoạ dành riêng cho thư viện giao diện `/ui-kit` không tham gia luồng nghiệp vụ hay phản hồi API.

## Khi nào xem lại

Chỉ xem lại khi cần môi trường mô phỏng tách biệt cho phát triển hoặc kiểm thử và có yêu cầu riêng để bật rõ ràng.
