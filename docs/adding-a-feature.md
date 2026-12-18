# Thêm một màn hình nghiệp vụ

Feature `auth` là ví dụ cho luồng chạy trên server. Các feature `events`, `tours`, `hr`, `organization` là ví dụ cho màn nghiệp vụ gọi backend.

Với Claude Code, dùng skill `/add-feature <tên> <mô tả>`.

## Theo dấu một thay đổi thật: đặt lại mật khẩu

1. Tra [yêu cầu](requirements/unou-system-features.md), [độ phủ](requirements/fe-coverage.md) và [màn đặt lại mật khẩu](screens/dat-lai-mat-khau.md). Đọc ADR [0001](decisions/0001-next-auth-v4.md), [0005](decisions/0005-feature-boundaries.md) và [0007](decisions/0007-mock-data.md).
2. Route `src/app/[locale]/(auth)/reset-password/page.tsx` lấy metadata, import từ `src/features/auth/index.ts`. Trang trong `pages/auth-pages.tsx` bọc form đọc query trong Suspense. Kiểm tra đường vào cho khách trong `src/shared/auth/paths.ts`.
3. Sửa validation trong `src/features/auth/types/schemas.ts`, hiển thị trong `components/reset-password-form.tsx` của feature. Hook trong `api/auth-api.ts` chuyển lỗi Server Action thành `ApiError`. Action xác thực token trước khi ghi. Đồng bộ thông báo vi/en và trạng thái chờ, lỗi, thành công.
4. Thử thiếu token, token không hợp lệ, hai mật khẩu khác nhau, thành công rồi dùng lại token. Đối chiếu thông báo, việc giữ dữ liệu khi lỗi và lối về đăng nhập ở cả hai locale.

## Trước khi viết

1. Tìm màn hình trong [danh mục màn hình](screens/README.md): route, quyền và component đã chọn sẵn từ prototype.
2. Mở `/ui-kit` (chạy `pnpm dev`) và bảng component trong `src/shared/AGENTS.md`. Khối nào đã có thì dùng lại.

## 1. Cấu trúc

Lấy `src/features/organization` làm mẫu: màn [Cấu hình doanh nghiệp](screens/cau-hinh-doanh-nghiep.md) là ví dụ ngắn nhất có đủ đọc, thêm, sửa và phân quyền. Mẫu cho danh sách có lọc: `src/features/hr/pages/staff-page.tsx`.

```text
src/features/organization/
  types/organization.ts        schema Zod, kiểu của form, bộ lọc mặc định
  api/organization-api.ts      hàm gọi `api`, đổi giá trị form thành body
  api/queries.ts               query key, hook đọc và hook ghi
  components/                  form, bảng, hộp thoại
  pages/settings-page.tsx      component cấp trang
  index.ts                     chỉ export thứ src/app cần
src/app/[locale]/(app)/organization/settings/page.tsx   route mỏng
```

Ranh giới do ESLint kiểm tra: feature chỉ import chính nó, `@/shared/*`, `@/locales/*`; `src/app` chỉ import feature qua `index.ts`. Dữ liệu mà hai feature cùng đọc nằm trong `src/shared/data`.

## 2. Nối API

1. Thêm kiểu phản hồi vào `src/shared/api/contract.ts`, đúng theo Swagger. Giá trị hợp lệ của trạng thái nằm trong `enums.ts`.
2. Thêm một dòng vào `src/shared/api/bff-rules.ts`: quyền cần có và trường định danh server phải điền. Thiếu dòng này thì BFF trả 404. Quyết định: [ADR 0009](decisions/0009-backend-through-bff.md).
3. Viết hàm trong `api/`. Không gửi `actorUserId` hay `companyId`; đường dẫn của công ty mình là `companies/me`.

```ts
// api/organization-api.ts
import { api } from "@/shared/api/client";

export const organizationApi = {
  saveSetting: (input: SettingInput) => api.put<IdResponse>("companies/me/settings", input),
};
```

```ts
// api/queries.ts
export const useSaveSetting = () =>
  useAction({
    mutationFn: (values: SettingInput) => organizationApi.saveSetting(values),
    invalidate: [companyKeys.all],
  });
```

- `useAction` làm mới dữ liệu theo `invalidate`. Form gọi `mutate`; nút bấm và `ConfirmDialog` gọi `run`, hàm này tự hiện toast.
- `api.getAll` đọc hết các trang, vì backend không trả tổng số. Lọc và sắp xếp khi đó làm ở trình duyệt bằng `matchesText` và `paginate`.
- Backend không có API nhập hàng loạt thì dùng `runBatch`.
- Endpoint mới cần có trong `mock-api/` để thử được bằng `pnpm dev:mock`. Quy tắc nào tự đoán thì ghi vào [hợp đồng backend](api/backend-contract.md).

## 3. Form

```tsx
const schema = useMemo(() => createSettingSchema(tv), [tv]);
const form = useForm<SettingInput>({ resolver: zodResolver(schema), defaultValues });
const onSubmit = useFormSubmit(form, async (values) => {
  await save.mutate(values);
  toast.success(t("added", { name: values.name }));
  onClose();
});
```

- `useFormSubmit` đặt lỗi `fieldErrors` của backend vào đúng ô, lỗi khác hiện toast.
- Form ngắn: `FormDialog`. Cần lý do khi từ chối, huỷ: `ReasonDialog`. Nhập Excel: `ImportDialog`.
- Form dài trên trang riêng: `Panel` + `FieldGroup`, `ActionBar` cho nút lưu, `Stepper` khi chia bước, và `useUnsavedChanges(form.formState.isDirty)`.
- `defaultValues` phải có đủ mọi trường (trường số để `undefined`), nếu thiếu thì form bị coi là đã sửa ngay khi mở.
- Đọc giá trị đang nhập bằng `useWatch`, không dùng `form.watch`.

## 4. Trang

- Một truy vấn: bọc nội dung trong `QueryState` để có sẵn trạng thái đang tải và lỗi.
- Danh sách: `useListUrlState` + `DataTable` + `useKeywordFilter`. Bộ lọc, trang và cách sắp xếp nằm trên URL nên F5 và chia sẻ link không mất.
- Bấm cả hàng để mở chi tiết: truyền `rowHref`, đồng thời đặt một `TextLink` thật trong cột chính.
- Trạng thái: `StatusBadge`. Tên trạng thái mới thêm vào nhóm `enums` của hai file ngôn ngữ.
- Trạng thái rỗng phải nói bước tiếp theo, và khác với "không có kết quả khớp bộ lọc".

## 5. Route

```tsx
// src/app/[locale]/(app)/hr/staff/page.tsx
import { Suspense } from "react";

import { StaffPage } from "@/features/hr";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("staff");

export default function Page() {
  return (
    <Suspense>
      <StaffPage />
    </Suspense>
  );
}
```

Thay cả nội dung `page.tsx` đang dùng `PlaceholderPage`. `Suspense` cần thiết vì trang danh sách đọc `useSearchParams`. Trang trong `/hr` đã có tiêu đề và tab từ layout; các trang khác tự đặt `PageHeader`.

Route mới (không có sẵn trong menu) cần thêm:

- một dòng trong `ROUTE_RULES` (`src/shared/auth/access.ts`). Bỏ qua bước này thì ai đăng nhập cũng mở được trang;
- quyền mới trong `KnownPermission` (`src/shared/auth/types.ts`) và trong tài khoản mẫu (`src/mock-data/users.server.ts`);
- một mục trong `src/layouts/app/navigation.ts` và khoá `nav.*` nếu trang có trên menu.

## 6. Chuỗi hiển thị

Thêm namespace của feature vào **cả** `src/locales/vi.json` và `en.json`, cùng khoá. Khoá không chứa dấu chấm.

## 7. Kiểm tra

```bash
pnpm lint && pnpm typecheck
```

Chạy `pnpm dev:mock`, mở trang ở cả `/` và `/en`, ở màn rộng và màn 375px, thử thao tác chính, rồi thử bằng tài khoản không có quyền. Xem log server: thiếu chuỗi dịch chỉ báo `MISSING_MESSAGE` ở đó. Cập nhật trạng thái trong [danh mục màn hình](screens/README.md).

Cùng thay đổi, cập nhật đặc tả màn, mục lục màn và dòng độ phủ liên quan. Khi sửa component chung, tra các màn sử dụng. Khi thay quyết định kiến trúc, lập ADR kế tiếp. Nếu yêu cầu thay đổi, cập nhật cả danh mục có mã và bản Word xuất từ đó, giữ bản Word gốc để đối chiếu.
