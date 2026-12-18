# src/mock-data: dữ liệu mẫu

Chỉ còn tài khoản đăng nhập mẫu, dùng cho chế độ mẫu (ADR 0010). Dữ liệu nghiệp vụ để thử giao diện nằm trong `mock-api/seed.mjs`, chạy bằng `pnpm dev:mock`.

| File              | Nội dung                                                                                     | Dùng ở                                                          |
| ----------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `users.server.ts` | Sáu tài khoản đăng nhập, quyền theo vai trò, id tương ứng trong backend, mã đặt lại mật khẩu | `shared/auth`, `shared/api/identity.server.ts`, `features/auth` |

- Chỉ chứa dữ liệu và kiểu của dữ liệu; lọc, sắp xếp, quy tắc nghiệp vụ nằm trong `api/` của feature. Không import gì ngoài `src/mock-data` (lint chặn).
- `users.server.ts` có `import "server-only"`: mật khẩu không được lọt vào bundle trình duyệt.
- Dữ liệu thay đổi nằm trong bộ nhớ và mất khi tải lại trang hoặc khởi động lại server.
- Không đặt dữ liệu cá nhân thật. Số điện thoại mẫu dùng dải `0900000xxx`.
