# Đăng nhập

Khách mở `/login` trực tiếp hoặc qua liên kết nội bộ cần xác thực. Giao diện dùng tiếng Việt hoặc tiếng Anh theo URL.

1. Nhập số điện thoại Việt Nam (10 chữ số, bắt đầu bằng 0) rồi chọn **Gửi mã xác thực**.
2. Nhập mã SMS gồm 6 chữ số. Màn hình hiển thị số điện thoại đã che, thời gian còn lại và nút đổi số. Có thể gửi lại sau 30 giây hoặc ngay khi mã hết hạn nếu thời hạn ngắn hơn.
3. Xác minh thành công mở trang đích nội bộ có quyền, mặc định quản trị viên vào `/admin`. Đăng xuất kết thúc phiên NextAuth và gửi yêu cầu thu hồi tới backend.

## Nghiệm thu

- Banner dùng ảnh Mã Pí Lèng. Trên desktop ảnh nằm bên trái biểu mẫu; dưới 901px ảnh nằm phía trên. Biểu tượng và tên Ovenote hiển thị trực tiếp trên ảnh. Phần giới thiệu có nền riêng để dễ đọc.
- Sai định dạng số hoặc mã hiển thị lỗi tại ô nhập. Mã sai giữ người dùng tại bước xác minh.
- Ở dev và staging, khi backend trả `developmentCode` gồm 6 chữ số, toast hiển thị mã cho người dùng nhập. Toast báo gửi mã thành công dùng nền trắng, biểu tượng và thanh thời gian xanh lá. Người dùng nhập mã vào ô OTP. Gửi lại cập nhật toast với mã mới.
- Gửi lại thành công xoá mã đang nhập và bắt đầu thời hạn mới. Đổi số đưa người dùng về bước đầu.
- Khi mã hết hạn, người dùng có thể yêu cầu mã mới. Màn hình không cho gửi lại mã cũ để xác minh.
- Chế độ mẫu cục bộ có số `0900000001` để thử OTP và mục tài khoản mẫu theo vai trò để thử các khu vực khác.

Đã đối chiếu mã nguồn với nhóm Swagger `auth-admin`. Nghiệm thu giao SMS thật cần số điện thoại của một tài khoản quản trị. [Độ phủ FE](../requirements/fe-coverage.md).

Đã kiểm thử trên trình duyệt với backend mô phỏng: mở trang cẩm nang khi chưa đăng nhập, yêu cầu mã, nhập sai nhận thông báo lỗi, gửi lại và xác minh bằng mã mới. Ứng dụng trở về trang cẩm nang đúng ngôn ngữ. Đăng xuất trở về biểu mẫu số điện thoại.

Đã kiểm thử trên trình duyệt với cấu hình staging, AUTH_MODE=backend và backend cục bộ. Gửi mã hiện toast chứa sáu chữ số; nhập mã từ toast mở được trang quản trị và đóng toast.
