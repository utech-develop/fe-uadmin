# src/shared/api: gọi backend

Trình duyệt → `client.ts` → `/api/bff/*` → `bff.server.ts` → `backend.server.ts` → backend ([ADR 0009](../../../docs/decisions/0009-backend-through-bff.md)).

| File                      | Vai trò                                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `client.ts`               | `api.get/post/put/patch/delete/upload/getAll`: cách duy nhất để trình duyệt gọi backend. Gặp 401 thì về trang đăng nhập                    |
| `bff-rules.ts`            | Bảng endpoint được phép, quyền cho doanh nghiệp và quản trị viên, trường định danh server điền                                             |
| `bff.server.ts`           | Kiểm tra phiên, nguồn gốc, quyền, chủ sở hữu rồi chuyển tiếp                                                                               |
| `identity.server.ts`      | Nối tài khoản mẫu với id trong backend                                                                                                     |
| `backend.server.ts`       | `backendRequest`: gọi `API_BASE_URL`, đổi lỗi của backend thành `ApiError`; `backendDownload` cho endpoint trả tệp                         |
| `sample-admin.server.ts`  | Dữ liệu mẫu cho `admin/*` khi backend trả 404, chỉ ở dev và staging ([ADR 0013](../../../docs/decisions/0013-du-lieu-mau-khu-quan-tri.md)) |
| `sample-data.ts`          | Header `X-Sample-Data` và danh sách đường dẫn đang trả dữ liệu mẫu, cho `SampleDataNotice`                                                 |
| `contract.ts`, `enums.ts` | Kiểu phản hồi theo Swagger, và các giá trị backend chấp nhận                                                                               |
| `types.ts`, `paginate.ts` | `Page<T>` (trang bắt đầu từ 1), `ListParams`, `paginate`                                                                                   |
| `api-error.ts`            | `ApiError` (`status`, `code`, `message`, `fieldErrors`, `hasServerMessage`) và `isApiError`                                                |
| `query-client.ts`         | Cấu hình TanStack Query: `staleTime` 30 giây, chỉ thử lại lỗi mạng và 5xx, không thử lại mutation                                          |

- Thêm endpoint: kiểu trong `contract.ts`, một dòng trong `bff-rules.ts`, phần trả lời trong `mock-api/`. Dòng có chữ cố định đặt trước dòng có tham số.
- Lệnh ghi có `actorUserId`, `checkedBy`, `approverId` hay `reviewerId` phải khai `actorBody` hoặc `actorQuery`. Quên thì backend nhận giá trị do trình duyệt gửi.
- Endpoint trả tệp khai `download: true`. Mở bằng liên kết `api.fileUrl(...)` ở tab mới; chỉ PDF, JPG, PNG hiện trong trình duyệt, loại khác tải xuống.
- Chỉ `client.ts` và `backend.server.ts` được gọi `fetch` (lint chặn).
- `hasServerMessage: true` chỉ khi `message` là câu tiếng Việt dành cho người dùng; nếu không, giao diện hiện câu dịch sẵn theo `status`. Câu bị vỡ mã hoá chữ cũng tính là không.
- Những chỗ backend thiếu hoặc chưa rõ: [docs/api/backend-contract.md](../../../docs/api/backend-contract.md).
