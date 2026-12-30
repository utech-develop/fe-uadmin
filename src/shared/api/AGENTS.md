# src/shared/api: gọi backend

Trình duyệt → `client.ts` → `/api/bff/*` → `bff.server.ts` → `backend.server.ts` → backend (ADR 0009). FE chỉ trả dữ liệu do backend trả về, kể cả khi backend chưa hỗ trợ endpoint.

| File                      | Vai trò                                                      |
| ------------------------- | ------------------------------------------------------------ |
| `client.ts`               | API client duy nhất của trình duyệt; 401 quay về đăng nhập   |
| `bff-rules.ts`            | Endpoint được phép, quyền và trường định danh server điền    |
| `bff.server.ts`           | Kiểm tra phiên, nguồn gốc, quyền, chủ sở hữu rồi chuyển tiếp |
| `identity.server.ts`      | Lấy userId và companyId từ phiên backend                     |
| `backend.server.ts`       | Gọi API_BASE_URL và đổi lỗi backend thành ApiError           |
| `contract.ts`, `enums.ts` | Kiểu phản hồi và giá trị backend chấp nhận                   |
| `types.ts`, `paginate.ts` | Kiểu trang và tham số danh sách                              |
| `api-error.ts`            | ApiError và chuẩn hoá lỗi backend                            |
| `query-client.ts`         | Cấu hình TanStack Query                                      |

- Endpoint mới cần kiểu trong `contract.ts` và dòng tương ứng trong `bff-rules.ts`.
- Lệnh ghi có định danh actor phải khai báo `actorBody` hoặc `actorQuery`; server lấy định danh từ phiên.
- Endpoint trả tệp khai báo `download: true`.
- Chỉ `client.ts` và `backend.server.ts` được gọi fetch.
- Endpoint backend chưa hỗ trợ cần ghi trong `docs/api/backend-contract.md`.
