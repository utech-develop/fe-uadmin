# Đăng nhập

Khách mở `/login` trực tiếp hoặc qua liên kết nội bộ cần xác thực. Giao diện dùng tiếng Việt hoặc tiếng Anh theo URL.

1. Nhập số điện thoại Việt Nam (10 chữ số, bắt đầu bằng 0) rồi chọn **Gửi mã xác thực**.
2. Nhập mã SMS gồm 6 chữ số. Màn hình hiển thị số điện thoại đã che, thời gian còn lại và nút đổi số. Có thể gửi lại sau 30 giây hoặc ngay khi mã hết hạn nếu thời hạn ngắn hơn.
3. Xác minh thành công mở trang đích nội bộ có quyền. Mặc định quản trị viên vào `/admin`, doanh nghiệp và cá nhân vào `/` ([ADR 0014](../decisions/0014-ba-loai-tai-khoan.md)). Đăng xuất kết thúc phiên NextAuth và gửi yêu cầu thu hồi tới backend.
4. Khi đang dùng, app tự gia hạn phiên, không hỏi lại mã. Không dùng quá 7 ngày thì đăng nhập lại ([ADR 0015](../decisions/0015-gia-han-phien.md)).

## Nghiệm thu

- Banner dùng ảnh Mã Pí Lèng. Trên desktop ảnh nằm bên trái biểu mẫu; dưới 901px ảnh nằm phía trên. Biểu tượng và tên Ovenote hiển thị trực tiếp trên ảnh. Phần giới thiệu có nền riêng để dễ đọc.
- Sai định dạng số hoặc mã hiển thị lỗi tại ô nhập. Mã sai giữ người dùng tại bước xác minh.
- Ở dev và staging, khi backend trả `developmentCode` gồm 6 chữ số, toast hiển thị mã cho người dùng nhập. Toast báo gửi mã thành công dùng nền trắng, biểu tượng và thanh thời gian xanh lá. Người dùng nhập mã vào ô OTP. Gửi lại cập nhật toast với mã mới.
- Số chưa có tài khoản báo ngay ở bước đầu, kèm nút chuyển sang [đăng ký](dang-ky.md) với số đã nhập. Lỗi nghiệp vụ khác hiện câu tiếng Việt của backend.
- Tài khoản doanh nghiệp mà backend chưa trả `companyId` vẫn đăng nhập được; trang chủ báo chưa mở được khu vực doanh nghiệp và menu chỉ còn Tổng quan.
- Gửi lại thành công xoá mã đang nhập và bắt đầu thời hạn mới. Đổi số đưa người dùng về bước đầu.
- Khi mã hết hạn, người dùng có thể yêu cầu mã mới. Màn hình không cho gửi lại mã cũ để xác minh.
- Chế độ mẫu cục bộ có số `0900000001` để thử OTP và mục tài khoản mẫu theo vai trò để thử các khu vực khác.

Đã đối chiếu mã nguồn với nhóm Swagger `auth-admin`. Nghiệm thu giao SMS thật cần số điện thoại của một tài khoản đã có. [Độ phủ FE](../requirements/fe-coverage.md).

Đã kiểm thử trên trình duyệt với backend mô phỏng: mở trang cẩm nang khi chưa đăng nhập, yêu cầu mã, nhập sai nhận thông báo lỗi, gửi lại và xác minh bằng mã mới. Ứng dụng trở về trang cẩm nang đúng ngôn ngữ. Đăng xuất trở về biểu mẫu số điện thoại.

Đã kiểm thử trên trình duyệt với cấu hình staging, AUTH_MODE=backend và backend cục bộ. Gửi mã hiện toast chứa sáu chữ số; nhập mã từ toast mở được trang quản trị và đóng toast.

Đã kiểm thử ngày 24/12/2026 trên app nối backend thật: số chưa có tài khoản báo đúng câu và hiện nút chuyển sang đăng ký. Tài khoản `BUSINESS_OWNER` chưa có `companyId` đăng nhập được, trang chủ báo chưa mở được khu vực doanh nghiệp, menu chỉ có Tổng quan; 14 trang có yêu cầu quyền đã thử đều chuyển tới `/forbidden`, BFF trả 403 và phiên gửi xuống trình duyệt không chứa token. Chưa kiểm thử `SUPER_ADMIN` trên backend thật sau ADR 0014.

Đã kiểm thử ngày 25/12/2026 trên app nối backend thật với tài khoản `INDIVIDUAL` chưa có sự kiện: menu có Tổng quan, Sự kiện, Điểm danh, Thông báo, Tạo sự kiện và cả năm trang đều mở được; 10 trang tour, đơn đặt, báo giá, thống kê, nhân sự, tổ chức, quản trị đã thử đều chuyển tới `/forbidden`; BFF trả 403 với tour, công ty và quản trị. Chưa thử tạo sự kiện.

Đã kiểm thử gia hạn phiên ngày 25/12/2026 trên app nối backend thật với tài khoản `SUPER_ADMIN`, tạm chỉnh mã để coi token là sắp hết hạn rồi đã hết hạn: 12 lệnh gọi cùng lúc đều trả 200 với một lần gia hạn; mở trang khi token đã hết hạn vẫn vào thẳng trang. Trường hợp backend từ chối hoặc không trả lời đã thử với backend giả trong script. Chưa thử trên Vercel với nhiều tiến trình.
