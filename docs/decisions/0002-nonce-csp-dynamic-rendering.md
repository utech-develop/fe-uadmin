# 0002. CSP dùng nonce, render động, chưa bật Cache Components

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-15

## Bối cảnh

Yêu cầu an toàn thông tin cần CSP chặt cho script. Next.js chỉ gắn nonce vào script của nó khi trang render theo request, nên dùng nonce thì không prerender hay cache trang được.

## Quyết định

- `src/proxy.ts` tạo nonce mới cho mỗi request. CSP (`src/shared/config/csp.ts`) có `script-src 'self' 'nonce-…' 'strict-dynamic'`; môi trường dev thêm `'unsafe-eval'`, production thêm `upgrade-insecure-requests`.
- Layout gốc gọi `await headers()`, nên mọi trang đều render động. Không bật `cacheComponents` trong `next.config.ts`.
- `style-src` cho phép `'unsafe-inline'`, vì Radix UI và Next.js đặt style inline. Rủi ro từ style inline thấp hơn nhiều so với script inline.
- Các header bảo mật khác (HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP) đặt trong `next.config.ts`.

## Hệ quả

- Không trang nào được cache ở CDN. Với app quản trị sau đăng nhập thì không mất gì.
- Ảnh từ domain khác (logo tải lên, ảnh đại diện) phải thêm domain đó vào `img-src`.
- Script bên thứ ba (analytics, chat) phải mang nonce: đọc từ header `x-nonce` (`headers()`) rồi truyền vào `<Script nonce>`. Domain chúng gọi tới phải thêm vào `connect-src`/`img-src` trong `csp.ts`.

## Khi nào xem lại

Khi màn hình điểm danh quét mã QR bằng camera trong trình duyệt: đổi `camera=()` thành `camera=(self)` trong Permissions-Policy (`next.config.ts`). Viết ADR mới trước khi bật `cacheComponents`.
