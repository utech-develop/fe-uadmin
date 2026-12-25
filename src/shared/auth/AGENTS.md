# src/shared/auth: đăng nhập và phân quyền

Phần nhạy cảm về bảo mật. Đổi gì ở đây thì chạy `pnpm dev` và thử lại đăng nhập, đăng xuất, đổi mật khẩu, và mở trang bằng tài khoản không có quyền.

- next-auth v4, phiên dạng JWT mã hoá trong cookie httpOnly (ADR 0001). `session` gửi xuống client chỉ có `user`.
- Server Action gọi `auth/admin/otp`; NextAuth gọi `auth/admin/verify` với platform WEB rồi gọi `auth/admin/me` ở server, kiểm tra thời hạn Bearer token ở mọi nơi đọc phiên (ADR 0011).
- `session-renewal.server.ts` đổi refresh token lấy token mới khi sắp hết hạn (ADR 0015). Proxy gia hạn cho trang, `getRenewedSessionToken` cho route handler. Refresh token chỉ dùng một lần: đừng gọi `auth/admin/session/refresh` ở chỗ khác, và đừng ghi cookie phiên khi chỉ đọc.
- Chỉ `dev:mock` dùng tài khoản mẫu theo mặc định.
- `backend-login.server.ts` đổi loại tài khoản của backend sang `accountType` và quyền (ADR 0014): `SUPER_ADMIN` → `admin`, `BUSINESS_OWNER` → `org`, `INDIVIDUAL` → `personal`. `org` không có `organization` nghĩa là backend chưa trả `companyId`. `sale` chưa loại tài khoản nào dùng.
- `accountType` chọn menu và trang đầu tiên. Quyền lấy từ `user.permissions`; code giao diện không suy quyền từ `orgRole`, trường này chỉ tài khoản mẫu có.
- `ROUTE_RULES` (`access.ts`) nối đường dẫn với quyền. `src/proxy.ts` và menu dùng chung bảng này. Tiền tố dài nhất thắng; `/` chỉ khớp trang chủ; trang không có trong bảng thì ai đăng nhập cũng mở được.
- Trang không cần đăng nhập chỉ có `GUEST_ONLY_PATHS` (`paths.ts`). `callbackUrl` luôn đi qua `safeCallbackUrl` để chống open redirect.
- Id của người dùng trong backend lấy ở `src/shared/api/identity.server.ts`, chỉ có ở server.
- Quyền mới: thêm vào `KnownPermission` (`types.ts`) và tài khoản mẫu.
- Client: `useCurrentUser`, `usePermission`, `<Can>` từ `@/shared/auth`. Server: `getCurrentUser()` từ `session.server.ts`.
- Server Action và route handler phải tự kiểm tra quyền; proxy chỉ chặn việc mở trang.
