# 0010. Xác thực quản trị qua backend

- Trạng thái: Thay phần đăng nhập bằng ADR 0011
- Ngày: 18/12/2026

Nhóm API quản trị cung cấp đăng nhập và tra tài khoản hiện tại. NextAuth v4 gọi hai endpoint ở server, giữ Bearer token cùng thời hạn trong cookie phiên mã hoá. BFF dùng token này và id tài khoản đã xác thực khi gọi backend. Phiên hết hạn yêu cầu đăng nhập lại.

Quyết định này thay phần đăng nhập mẫu mặc định của ADR 0007 và ánh xạ id mẫu của ADR 0009 đối với tài khoản thật. Chế độ mẫu dành cho backend local, tắt trong production. Xem lại khi backend bổ sung quyền chi tiết, làm mới token hoặc quản lý mật khẩu.
