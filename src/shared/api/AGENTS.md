# src/shared/api: kiểu dữ liệu và lỗi dùng chung

| File                | Vai trò                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------ |
| `types.ts`          | `Page<T>` (trang bắt đầu từ 1), `ListParams`, `SortState`                                                    |
| `paginate.ts`       | `paginate(rows, page, size)`: cắt một trang từ danh sách đầy đủ, trả `Page<T>`                               |
| `api-error.ts`      | `ApiError` (`status`, `code`, `message`, `fieldErrors`, `hasServerMessage`) và `isApiError`                  |
| `query-client.ts`   | Cấu hình TanStack Query: `staleTime` 30 giây, chỉ thử lại lỗi mạng và 5xx, không thử lại mutation            |
| `backend.server.ts` | `backendGet(path, schema, query)`: GET tới `API_BASE_URL`, kiểm tra phản hồi bằng Zod. **Chưa nơi nào dùng** |

- Hàm dữ liệu của feature ném `ApiError` với `status` như HTTP (404, 409, 422 kèm `fieldErrors`) để `useApiErrorMessage` và `applyFieldErrors` xử lý như với API thật.
- `hasServerMessage: true` chỉ khi `message` là câu đã dịch dành cho người dùng; nếu không, giao diện hiện câu dịch sẵn theo `status`.
- `backend.server.ts` là file duy nhất được gọi `fetch`. Nó chưa gửi token; cách giữ token backend phải chốt bằng ADR trước khi nối API cần đăng nhập (ADR 0007).
