# src/features: nghiệp vụ

Mỗi nghiệp vụ một thư mục. Hiện có `auth` (đăng nhập, mật khẩu) và `ui-kit` (trang xem component, không phải mẫu nghiệp vụ). Làm feature mới bằng skill `add-feature` hoặc theo `docs/adding-a-feature.md`, trong đó có code mẫu đầy đủ.

```text
<feature>/
  types/       kiểu dữ liệu, schema Zod `create<X>Schema(t)`, hằng số lọc/sắp xếp
  api/         <x>-api.ts đọc src/mock-data; queries.ts chứa query key và hook TanStack Query
  components/  bảng, form, bộ lọc
  pages/       component cấp trang
  index.ts     chỉ export thứ src/app cần
```

- Chỉ import file trong chính feature, `@/shared/*`, `@/locales/*`, `@/mock-data/*`. Hai feature cần chung một thứ thì chuyển nó xuống `src/shared`.
- Chỉ các hàm trong `api/` đọc `src/mock-data`. Hàm giữ dạng async, trả `Page<T>` (dùng `paginate`) và ném `ApiError` như API thật, để sau này chỉ thay thân hàm.
- Dữ liệu ở client chỉ qua TanStack Query; mutation xong thì `invalidateQueries` key gốc. Không chép dữ liệu API vào `useState`.
- Danh sách: `useListUrlState` + `DataTable`; lọc, sắp xếp, phân trang nằm trên URL.
- Form: field trong `@/shared/ui/form/form-fields`, schema dựng từ `rules` (`@/shared/utils/validation`). Lỗi có `fieldErrors`: `applyFieldErrors`; lỗi khác: `toast.error(useApiErrorMessage()(error))`. Form trên trang riêng có `useUnsavedChanges(isDirty)`.
- `Button` mặc định là `type="button"`; nút gửi form phải ghi `type="submit"`.
- Ẩn nút theo quyền bằng `<Can permission="...">` hoặc `usePermission`. Backend vẫn phải kiểm tra lại.
- Chuỗi hiển thị: namespace riêng của feature trong `src/locales/*.json`. Ngoại lệ duy nhất là dữ liệu mẫu trong `ui-kit`.
