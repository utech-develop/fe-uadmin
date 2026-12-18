# 0011. Xác minh tài khoản quản trị bằng OTP qua SMS

Nhóm API quản trị thay đăng nhập bằng mật khẩu bằng hai thao tác gửi và xác minh OTP. Quyết định này thay phần đăng nhập của ADR 0010.

Server Action gửi số điện thoại đến backend. NextAuth chỉ mở phiên sau khi backend xác minh mã và trả hồ sơ quản trị tương ứng. Số điện thoại và mã chỉ đi trong body. Giao diện nhận thời hạn mã, và chỉ hiện mã mô phỏng khi chạy chế độ mẫu với backend loopback.

Phiên tiếp tục dùng cookie mã hoá và hết hạn theo access token. Khi đăng xuất, server gửi refresh token tới endpoint thu hồi phiên. Người dùng xác minh OTP lại khi phiên hết hạn.
