# 0003. `proxy.ts` gọi next-intl với request gốc rồi chèn header

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-15

## Bối cảnh

Proxy phải làm ba việc: tạo nonce CSP, chặn route theo đăng nhập và quyền, xử lý locale bằng next-intl. Cách thường thấy là tạo request mới có thêm header nonce (`new NextRequest(request, { headers })`) rồi đưa cho next-intl. Với Next 16.5, cách đó làm điều hướng phía client (request RSC có `_rsc`) bị 307 lặp vô hạn.

## Quyết định

Gọi `intlMiddleware(request)` với request gốc. Sau đó chèn `x-nonce` và `content-security-policy` vào response qua cặp header `x-middleware-request-*` và `x-middleware-override-headers` (hàm `addRequestHeaders`). Next.js đọc nonce từ header CSP đó và gắn vào script.

## Hệ quả

- Đừng "đơn giản hoá" proxy bằng cách bọc request trước khi gọi next-intl.
- Redirect (đăng nhập, locale) không cần nonce cho render, nên `addRequestHeaders` bỏ qua response redirect.
- Matcher bỏ qua `/api`, `/_next`, `/_vercel` và file có phần mở rộng.

## Khi nào xem lại

Khi nâng Next.js hoặc next-intl: thử bọc request lại; nếu điều hướng client hết lỗi thì có thể bỏ `addRequestHeaders`. Kiểm tra bằng cách chuyển trang qua `Link` và xem có request `_rsc` bị 307 không.
