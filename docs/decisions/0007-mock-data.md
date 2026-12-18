# 0007. Dùng dữ liệu mẫu trực tiếp khi chưa có backend

- Trạng thái: Thay một phần bởi 0009 và 0010
- Ngày: 2026-12-15

## Bối cảnh

Chưa có hợp đồng API cho phần quản trị. fe-ucms từng dựng backend giả bằng MSW và một lớp BFF rồi bỏ, vì phức tạp hơn mức cần khi quy ước API chỉ là giả định.

## Quyết định

- Dữ liệu mẫu nằm trong `src/mock-data` (chỉ dữ liệu và kiểu, không import gì của app). Các hàm trong `api/` của feature đọc thẳng dữ liệu này; component không import trực tiếp.
- Hàm dữ liệu giữ dạng async, trả `Page<T>` và ném `ApiError` như API thật, để khi có backend chỉ thay thân hàm. `src/shared/api/backend.server.ts` là chỗ duy nhất được gọi `fetch`, đọc `API_BASE_URL`; hiện chưa có nơi nào dùng.
- Đăng nhập so tài khoản với `src/mock-data/users.server.ts`. Quên, đặt lại, đổi mật khẩu chạy bằng Server Action để mật khẩu không xuống trình duyệt.
- **`APP_ENV=production` từ chối mọi tài khoản mẫu**, vì mật khẩu của chúng nằm trong repo. Trang đăng nhập cũng không hiện gợi ý tài khoản ở môi trường này.

## Hệ quả

- Chưa đăng nhập được ở production cho tới khi nối backend. Đây là chủ ý: app quản trị không được mở bằng mật khẩu ai cũng đọc được.
- Dev và staging đăng nhập bằng tài khoản mẫu. Không đưa dữ liệu thật vào các môi trường này khi chưa nối backend.
- Mật khẩu đổi chỉ nằm trong bộ nhớ server, mất khi khởi động lại.

## Khi nào xem lại

Khi có hợp đồng API. Việc cần làm: thay `findUser` trong `auth-options.server.ts`, thay các Server Action trong `features/auth/api`, thay `getShellSummary`, thay thân hàm `api/` của từng feature, rồi quyết định nơi giữ token backend (không để xuống trình duyệt). Viết ADR mới trước khi làm.
