# src/layouts: khung trang

| Thư mục   | Nội dung                                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------------------------- |
| `app/`    | Khung sau đăng nhập: `AppLayout`, menu trái, thanh đầu trang, tìm kiếm, hoạt động gần đây, tài khoản, `HrLayout` |
| `auth/`   | Khung đăng nhập với tranh minh hoạ                                                                               |
| `system/` | `PlaceholderPage` (trang chờ), `StatusPage` (403, 404), `pageMetadata`                                           |

- Menu khai báo ở `app/navigation.ts`. `visibleNav(user)` ẩn mục theo `ROUTE_RULES`, không tự kiểm tra vai trò ở đây.
- Số đếm trên menu, hoạt động và thẻ "đang điểm danh" lấy từ `useShellSummary` (`src/shared/shell`), ghép từ các danh sách mà màn hình cũng dùng.
- Dưới 901px (biến thể `shell:` của Tailwind) menu thành ngăn kéo. Từ 901px menu thu gọn được bằng nút hoặc Ctrl+B, trạng thái nằm trong cookie `uadmin_sidebar`.
- Logo và tranh là bản tạm theo prototype: `logo.tsx`, `auth/ha-long-art.tsx`.
- Chỉ import `src/layouts`, `src/shared`, `src/locales` (lint chặn).
