# 0006. Tiếng Việt không tiền tố URL, tiếng Anh `/en`

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-15

## Bối cảnh

Người dùng chủ yếu là người Việt. Prototype chỉ có tiếng Việt, nhưng base fe-ucms đã có sẵn hai ngôn ngữ và tách chuỗi ngay từ đầu rẻ hơn nhiều so với làm sau.

## Quyết định

- next-intl với `localePrefix: "as-needed"`: `vi` là mặc định, không có tiền tố; `en` dùng `/en/...`. Cấu hình ở `src/shared/i18n/routing.ts`.
- Chuỗi nằm trong `src/locales/vi.json`, `en.json`, cùng bộ khoá và cùng tham số ICU.
- `Link`, `useRouter`, `redirect` lấy từ `@/shared/i18n/navigation` (lint chặn bản của Next).
- Đổi ngôn ngữ trong menu tài khoản, hoặc góc trên của trang đăng nhập.

## Hệ quả

- Điều hướng bằng `next/link` hoặc `useRouter` của Next sẽ mất `/en`; lint chặn.
- Lần đầu vào trang không có tiền tố, người dùng được chuyển theo `Accept-Language` của trình duyệt (trình duyệt tiếng Anh sẽ sang `/en`). Muốn luôn mở tiếng Việt thì đặt `localeDetection: false` trong `routing.ts`.
- `callbackUrl` sau đăng nhập giữ nguyên tiền tố ngôn ngữ.

## Khi nào xem lại

Khi chốt app chỉ dùng tiếng Việt: bỏ `en` khỏi `routing.locales` và xoá `en.json`.
