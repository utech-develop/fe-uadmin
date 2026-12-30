# src/shared/auth: đăng nhập và phân quyền

- next-auth v4 lưu phiên JWT mã hoá trong cookie httpOnly (ADR 0001). Chỉ chấp nhận phiên có token backend.
- Luồng OTP gọi auth/admin/otp, auth/admin/verify và auth/admin/me; refresh token chỉ được gia hạn trong session-renewal.server.ts.
- backend-login.server.ts ánh xạ loại tài khoản backend sang quyền FE (ADR 0014).
- ROUTE_RULES nối đường dẫn với quyền; Server Action và route handler tự kiểm tra quyền.
- Id người dùng và companyId lấy từ phiên do backend xác nhận. Không nhận định danh từ trình duyệt.
