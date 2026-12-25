# src/layouts: khung trang

| Thư mục   | Nội dung                                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------------------------- |
| `app/`    | Khung sau đăng nhập: `AppLayout`, menu trái, thanh đầu trang, tìm kiếm, hoạt động gần đây, tài khoản, `HrLayout` |
| `auth/`   | Khung đăng nhập với tranh minh hoạ                                                                               |
| `system/` | `StatusPage` (403, 404), `pageMetadata`                                                                          |

- Menu khai báo ở `app/navigation.ts`. `visibleNav(user, showVerification)` ẩn mục theo `ROUTE_RULES`, không tự kiểm tra vai trò ở đây.
- Số đếm trên menu, hoạt động và thẻ "đang điểm danh" lấy từ `useShellSummary` (`src/shared/shell`), ghép từ các danh sách mà màn hình cũng dùng.
- Dưới 901px (biến thể `shell:` của Tailwind) menu thành ngăn kéo. Từ 901px menu thu gọn được bằng nút ở cuối menu hoặc Ctrl+B, trạng thái nằm trong cookie `uadmin_sidebar`.
- Logo trong `logo.tsx` là bản tạm theo prototype. Khung xác thực dùng ảnh nền `public/images/ma-pi-leng.jpg`; từ 901px cột ảnh ghim cố định (`sticky`), trang vẫn là vùng cuộn duy nhất.
- Chỉ import `src/layouts`, `src/shared`, `src/locales` (lint chặn).
