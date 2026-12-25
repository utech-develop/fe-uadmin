# 0015. Tự gia hạn phiên bằng refresh token

- Trạng thái: Đã chấp nhận
- Ngày: 25/12/2026

## Bối cảnh

Access token của backend có hạn 1 giờ, refresh token 30 ngày. Theo [ADR 0011](0011-admin-otp.md), hết access token là người dùng phải nhập OTP lại, kể cả khi đang làm việc. Backend có `POST auth/admin/session/refresh`: mỗi refresh token chỉ dùng một lần, đổi xong thì token cũ hỏng ngay.

## Quyết định

- Server gia hạn khi access token còn dưới 5 phút hoặc đã hết hạn. Việc này nằm ở `src/shared/auth/session-renewal.server.ts`, được `proxy.ts` gọi khi mở trang và BFF gọi khi trình duyệt lấy dữ liệu.
- Các yêu cầu đến cùng lúc trong một tiến trình dùng chung một lần gia hạn. Kết quả giữ 5 phút cho những yêu cầu còn mang cookie cũ.
- Trên Vercel nhiều tiến trình chạy song song nên có thể có yêu cầu gia hạn sau và bị từ chối. Nếu access token còn hạn, yêu cầu đó vẫn chạy tiếp. Nếu đã hết hạn, `client.ts` chờ 1 giây rồi gửi lại một lần với cookie mới trước khi đưa về trang đăng nhập.
- Backend từ chối refresh token thì người dùng đăng nhập lại. Backend không trả lời thì giữ cookie: BFF báo lỗi kết nối, còn mở trang thì về trang đăng nhập cho tới khi backend chạy lại.
- Kết quả gia hạn có kèm hồ sơ, nên tên, loại tài khoản và `companyId` mới có hiệu lực mà không cần đăng nhập lại.
- `GET /api/auth/session` do app tự trả lời, không qua next-auth. next-auth ghi lại cookie ở mỗi lần đọc nên có thể đè cookie vừa gia hạn.
- Cookie phiên có hạn 7 ngày, tính lại ở mỗi lần gia hạn.

Quyết định này thay phần "hết hạn theo access token" của ADR 0011.

## Hệ quả

Người dùng thường xuyên không phải nhập OTP lại; nghỉ quá 7 ngày thì phải nhập. Access token đã cấp vẫn dùng được tối đa 1 giờ sau khi tài khoản bị khoá, vì backend không thu hồi access token.

## Khi nào xem lại

Khi backend cho dùng lại refresh token cũ trong vài giây (bỏ được bước gửi lại), đổi thời hạn token, hoặc khi app có kho dùng chung giữa các tiến trình.
