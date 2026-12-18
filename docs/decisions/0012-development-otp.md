# 0012. Hiện mã OTP thử nghiệm ở dev và staging

Backend thử nghiệm trả `developmentCode` trong phản hồi gửi mã khi chưa có SMS. Quyết định này thay điều kiện chỉ hiện mã với backend loopback của ADR 0011.

Server Action trả mã thử nghiệm gồm 6 chữ số cho giao diện ở dev và staging. Toast hiện sau lần gửi đầu và cập nhật khi gửi lại. Ở production, Server Action chỉ trả thời hạn. Khi backend gửi SMS và bỏ trường mã thử nghiệm, người dùng nhập mã từ điện thoại.
