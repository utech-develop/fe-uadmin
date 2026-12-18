# 0009. Gọi backend thật qua BFF

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-17

## Bối cảnh

Backend đã có API cho phần du lịch, sự kiện và doanh nghiệp (nhóm Swagger `travel-admin`, `organization-admin`). Tuy vậy backend chưa có đăng nhập, chưa có API người dùng hiện tại và không kiểm tra người gọi: `actorUserId`, `companyId` do bên gọi tự khai. Nếu trình duyệt gọi thẳng, ai cũng có thể tự nhận là người khác.

[ADR 0007](0007-mock-data.md) đọc dữ liệu mẫu ngay trong app, nên không còn phù hợp cho các màn đã có API.

## Quyết định

- Trình duyệt chỉ gọi `/api/bff/*`. Route này kiểm tra phiên, quyền và nguồn gốc request, rồi mới gọi backend bằng `API_BASE_URL`.
- `src/shared/api/bff-rules.ts` liệt kê từng endpoint được phép, quyền cần có và trường định danh. Endpoint không có trong bảng thì trả 404.
- `actorUserId`, `checkedBy`, `approverId`, `reviewerId`, `companyId`, `ownerUserId` luôn do server điền từ phiên. Giá trị trình duyệt gửi lên bị bỏ. Tài khoản doanh nghiệp gọi `companies/me`.
- Sự kiện và đặt chỗ được kiểm tra có thuộc người gọi hay không trước khi chuyển tiếp.
- Đăng nhập vẫn dùng tài khoản mẫu. `BACKEND_USER_IDS` và `BACKEND_COMPANY_ID` nối tài khoản mẫu với id trong backend.
- `X-Settlement-Key` chỉ nằm ở server (`BACKEND_SETTLEMENT_KEY`).
- `mock-api/` là backend giả lập chạy riêng bằng `pnpm dev:mock`. Nó chỉ phục vụ thử giao diện, không đi vào bản build.
- `img-src` cho phép ảnh `https:` vì backend lưu ảnh bằng liên kết. `Permissions-Policy` cho phép camera của chính app để quét vé.

## Hệ quả

- Màn hình dùng dữ liệu thật ngay khi backend có dữ liệu, không phải đổi code.
- Thêm một API là phải thêm một dòng vào `bff-rules.ts`.
- BFF chỉ bảo vệ đường đi qua app này. Backend vẫn mở cho người gọi thẳng, nên **chưa đưa dữ liệu thật vào** cho tới khi backend tự xác thực.
- BFF chưa kiểm tra được tour có thuộc công ty hay không, vì backend không có API liệt kê tour của công ty.
- Ảnh từ tên miền bất kỳ lộ địa chỉ IP của người xem cho nơi chứa ảnh.

## Khi nào xem lại

Khi backend có đăng nhập: thay `backendIdentity` bằng token của backend giữ ở server, bỏ `BACKEND_USER_IDS`. Khi có API tải tệp: thu hẹp `img-src` về tên miền chứa ảnh.
