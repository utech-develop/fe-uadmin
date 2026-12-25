# src/features: nghiệp vụ

Mỗi nghiệp vụ một thư mục: `auth` (đăng nhập, mật khẩu, hồ sơ cá nhân), `events` (tổng quan, sự kiện, điểm danh, thông báo, thống kê, tìm kiếm), `tours` (tour, đặt chỗ, duyệt tour, cẩm nang), `hr` (nhân viên, chấm công, lịch), `organization` (hồ sơ, cấu hình, gói, duyệt và khoá doanh nghiệp), `system` (quản trị hệ thống: tổng quan, tài khoản, sự kiện, nhật ký, cài đặt), `ui-kit` (trang xem component, không phải mẫu nghiệp vụ). Làm feature mới bằng skill `add-feature` hoặc theo `docs/adding-a-feature.md`, trong đó chỉ rõ file mẫu.

```text
<feature>/
  types/       kiểu dữ liệu, schema Zod `create<X>Schema(t)`, hằng số lọc/sắp xếp
  api/         <x>-api.ts gọi `api`, đổi form thành body; queries.ts chứa query key và hook
  components/  bảng, form, bộ lọc
  pages/       component cấp trang
  index.ts     chỉ export thứ src/app cần
```

- Chỉ import file trong chính feature, `@/shared/*`, `@/locales/*`. Hai feature cần chung một thứ thì chuyển nó xuống `src/shared`; dữ liệu dùng chung nằm ở `src/shared/data`.
- Chỉ các hàm trong `api/` gọi `api`. Không gửi `actorUserId`, `companyId`: server điền. Backend không trả tổng số, nên danh sách lấy bằng `api.getAll` rồi lọc và cắt trang ở trình duyệt.
- Riêng `auth` dùng NextAuth cho đăng nhập, Server Action cho gửi OTP và đăng ký; các Server Action mật khẩu chỉ dành cho chế độ mẫu.
- Dữ liệu ở client chỉ qua TanStack Query; thao tác ghi dùng `useAction` với key gốc trong `invalidate`. Không chép dữ liệu API vào `useState`.
- Danh sách: `useListUrlState` + `DataTable`; lọc, sắp xếp, phân trang nằm trên URL.
- Form: field trong `@/shared/ui/form/form-fields`, schema dựng từ `rules` (`@/shared/utils/validation`). Gửi form qua `useFormSubmit`: hook này đặt `fieldErrors` vào ô và hiện toast cho lỗi khác. Form trên trang riêng có `useUnsavedChanges(isDirty)`.
- `Button` mặc định là `type="button"`; nút gửi form phải ghi `type="submit"`.
- Ẩn nút theo quyền bằng `<Can permission="...">` hoặc `usePermission`. Backend vẫn phải kiểm tra lại.
- Chuỗi hiển thị: namespace riêng của feature trong `src/locales/*.json`. Ngoại lệ duy nhất là dữ liệu mẫu trong `ui-kit`.
