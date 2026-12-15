# 0001. Dùng next-auth v4 thay vì Auth.js v5

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-15

## Bối cảnh

Cần đăng nhập bằng tên đăng nhập và mật khẩu, phiên nằm trong cookie httpOnly. fe-ucms đã dùng next-auth 4.24 vì lúc đó Auth.js v5 chỉ có bản beta. Dùng chung một bản giúp chuyển code giữa hai app dễ hơn.

## Quyết định

Dùng `next-auth` 4.24, phiên dạng JWT. Cấu hình nằm trong `src/shared/auth/auth-options.server.ts`, tạo lười qua `getAuthOptions()`. Server Component đọc phiên bằng cách giải mã cookie (`session.server.ts`), không chạy callback.

Cookie có tiền tố `uadmin.` (`src/shared/config/session-cookie.ts`). Cookie không phân biệt cổng, nên nếu dùng tên mặc định thì fe-ucms (3000) và fe-uadmin (3001) trên localhost sẽ ghi đè phiên của nhau.

## Hệ quả

- Dùng API của v4: `NextAuthOptions`, `CredentialsProvider`, `getToken` (`next-auth/jwt`), `useSession`/`signIn`/`signOut` (`next-auth/react`).
- Không làm theo hướng dẫn của Auth.js v5 (`auth()`, `handlers`): code đó không chạy với v4.
- Gọi `getToken` phải truyền `cookieName: sessionCookieName()`.

## Khi nào xem lại

Auth.js v5 ra bản stable, hoặc khi đổi phương thức đăng nhập (prototype vẽ số điện thoại và OTP).
