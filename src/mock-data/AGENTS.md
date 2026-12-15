# src/mock-data: dữ liệu mẫu

Chưa có backend (ADR 0007). Hàm trong `api/` của từng feature đọc thẳng dữ liệu ở đây; component không import trực tiếp.

| File              | Nội dung                                                         | Dùng ở                                 |
| ----------------- | ---------------------------------------------------------------- | -------------------------------------- |
| `users.server.ts` | Sáu tài khoản đăng nhập, quyền theo vai trò, mã đặt lại mật khẩu | `shared/auth`, `features/auth`         |
| `shell.ts`        | Số đếm trên menu, hoạt động gần đây, điểm dừng đang điểm danh    | `shared/shell/shell-summary.server.ts` |

- Chỉ chứa dữ liệu và kiểu của dữ liệu; lọc, sắp xếp, quy tắc nghiệp vụ nằm trong `api/` của feature. Không import gì ngoài `src/mock-data` (lint chặn).
- `users.server.ts` có `import "server-only"`: mật khẩu không được lọt vào bundle trình duyệt.
- Dữ liệu thay đổi nằm trong bộ nhớ và mất khi tải lại trang hoặc khởi động lại server.
- Không đặt dữ liệu cá nhân thật. Số điện thoại mẫu dùng dải `0900000xxx`.
