# Thêm một màn hình nghiệp vụ

Feature `auth` là ví dụ đang triển khai. Phần `staff` bên dưới là mẫu thiết kế cho danh sách, các file minh họa chưa có trong cây source.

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

```text
src/mock-data/staff.ts                     dữ liệu mẫu
src/features/staff/
  types/staff.ts                           kiểu, schema Zod, bộ lọc mặc định
  api/staff-api.ts                         hàm dữ liệu, trả Page<T>, ném ApiError
  api/queries.ts                           query key và hook TanStack Query
  components/staff-create-dialog.tsx       form
  pages/staff-list-page.tsx                component cấp trang
  index.ts                                 chỉ export thứ src/app cần
src/app/[locale]/(app)/hr/staff/page.tsx   route mỏng
```

Ranh giới do ESLint kiểm tra: feature chỉ import chính nó, `@/shared/*`, `@/locales/*` và `@/mock-data/*`; `src/app` chỉ import feature qua `index.ts`. Hai feature cần chung một thứ thì chuyển xuống `src/shared`.

## 2. Kiểu và dữ liệu

```ts
// src/mock-data/staff.ts
export type MockStaff = { id: string; name: string; phone: string; role: "manager" | "operator" | "guide" };

export const MOCK_STAFF: MockStaff[] = [
  { id: "s1", name: "Trần Thu Hà", phone: "0900000101", role: "guide" },
  { id: "s2", name: "Nguyễn Minh Tuấn", phone: "0900000102", role: "operator" },
];
```

```ts
// src/features/staff/types/staff.ts
import { z } from "zod";

import { rules, type ValidationT } from "@/shared/utils/validation";

export const STAFF_ROLES = ["manager", "operator", "guide"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];
export type Staff = { id: string; name: string; phone: string; role: StaffRole };

/** `""` means "all"; keys become query parameters. */
export type StaffFilters = { keyword: string; role: string };
export const STAFF_FILTER_DEFAULTS: StaffFilters = { keyword: "", role: "" };
export const STAFF_SORT_FIELDS = ["name"] as const;

export function createStaffSchema(t: ValidationT) {
  return z.object({ name: rules.requiredText(t, 120), phone: rules.phoneVn(t), role: rules.requiredSelect(t) });
}
export type StaffInput = z.infer<ReturnType<typeof createStaffSchema>>;
export const STAFF_FIELDS = ["name", "phone", "role"] as const;
```

Component không import `src/mock-data`; chỉ hàm trong `api/` được đọc. Khi có backend thì thay thân các hàm này, phần còn lại giữ nguyên.

```ts
// src/features/staff/api/staff-api.ts
import { MOCK_STAFF } from "@/mock-data/staff";
import { ApiError } from "@/shared/api/api-error";
import { paginate } from "@/shared/api/paginate";
import type { ListParams, Page } from "@/shared/api/types";

import type { Staff, StaffFilters, StaffInput, StaffRole } from "../types/staff";

let rows: Staff[] = [...MOCK_STAFF];

export const staffApi = {
  async list({ page, size, sort, filters }: ListParams<StaffFilters>): Promise<Page<Staff>> {
    const keyword = filters?.keyword.toLowerCase() ?? "";
    const found = rows.filter(
      (row) => row.name.toLowerCase().includes(keyword) && (!filters?.role || row.role === filters.role),
    );
    if (sort) found.sort((a, b) => a.name.localeCompare(b.name, "vi") * (sort.direction === "asc" ? 1 : -1));
    return paginate(found, page, size);
  },

  async create(input: StaffInput): Promise<Staff> {
    if (rows.some((row) => row.phone === input.phone)) {
      throw new ApiError({
        status: 422,
        code: "VALIDATION",
        message: "Phone already used",
        fieldErrors: { phone: "Số điện thoại đã được dùng." },
      });
    }
    const staff = { ...input, role: input.role as StaffRole, id: crypto.randomUUID() };
    rows = [staff, ...rows];
    return staff;
  },
};
```

Câu trong `fieldErrors` hiện nguyên văn cho người dùng, nên backend phải trả đúng ngôn ngữ đang dùng.

```ts
// src/features/staff/api/queries.ts
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ListParams } from "@/shared/api/types";

import type { StaffFilters, StaffInput } from "../types/staff";
import { staffApi } from "./staff-api";

const staffKeys = {
  all: ["staff"] as const,
  list: (params: ListParams<StaffFilters>) => [...staffKeys.all, "list", params] as const,
};

export function useStaffQuery(params: ListParams<StaffFilters>) {
  return useQuery({
    queryKey: staffKeys.list(params),
    queryFn: () => staffApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: StaffInput) => staffApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: staffKeys.all }),
  });
}
```

## 3. Form

```tsx
// src/features/staff/components/staff-create-dialog.tsx
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";
import { FieldGroup } from "@/shared/ui/field";
import { applyFieldErrors } from "@/shared/ui/form/apply-field-errors";
import { SelectField, TextField } from "@/shared/ui/form/form-fields";

import { useCreateStaff } from "../api/queries";
import { createStaffSchema, STAFF_FIELDS, STAFF_ROLES, type StaffInput } from "../types/staff";

export function StaffCreateDialog() {
  const t = useTranslations("staff");
  const tv = useTranslations("validation");
  const errorMessage = useApiErrorMessage();
  const [open, setOpen] = useState(false);
  const create = useCreateStaff();
  const schema = useMemo(() => createStaffSchema(tv), [tv]);
  const form = useForm<StaffInput>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", role: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await create.mutateAsync(values);
      toast.success(t("created"));
      form.reset();
      setOpen(false);
    } catch (error) {
      if (!applyFieldErrors(error, form.setError, STAFF_FIELDS)) toast.error(errorMessage(error));
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>{t("add")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("add")}</DialogTitle>
        </DialogHeader>
        <form className="contents" onSubmit={onSubmit} noValidate>
          <DialogBody>
            <FieldGroup>
              <TextField control={form.control} name="name" label={t("name")} required />
              <TextField control={form.control} name="phone" label={t("phone")} inputMode="tel" required />
              <SelectField
                control={form.control}
                name="role"
                label={t("role")}
                options={STAFF_ROLES.map((role) => ({ value: role, label: t(`roles.${role}`) }))}
                placeholder={t("chooseRole")}
                required
              />
            </FieldGroup>
          </DialogBody>
          <DialogFooter>
            <Button type="submit" disabled={create.isPending}>
              {t("add")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

Form dài nằm trên trang riêng: dùng `Panel` + `FieldGroup`, `ActionBar` cho nút lưu, `Stepper` khi chia bước, và thêm `useUnsavedChanges(form.formState.isDirty)`. `defaultValues` phải có đủ mọi trường (trường số để `undefined`), nếu thiếu thì form bị coi là đã sửa ngay khi mở.

## 4. Trang danh sách

```tsx
// src/features/staff/pages/staff-list-page.tsx
"use client";

import { useTranslations } from "next-intl";
import { useEffect, useEffectEvent, useState } from "react";

import { Can } from "@/shared/auth";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useListUrlState } from "@/shared/hooks/use-list-url-state";
import { Person } from "@/shared/ui/avatar";
import { DataTable, type DataTableColumn } from "@/shared/ui/data-table/data-table";
import { SearchInput } from "@/shared/ui/search-input";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Toolbar, ToolbarActions } from "@/shared/ui/toolbar";
import { maskPhone } from "@/shared/utils/format";

import { useStaffQuery } from "../api/queries";
import { StaffCreateDialog } from "../components/staff-create-dialog";
import { STAFF_FILTER_DEFAULTS, STAFF_ROLES, STAFF_SORT_FIELDS, type Staff } from "../types/staff";

export function StaffListPage() {
  const t = useTranslations("staff");
  const errorMessage = useApiErrorMessage();
  const { params, setPage, setSize, setSort, setFilters } = useListUrlState({
    filterDefaults: STAFF_FILTER_DEFAULTS,
    sortableFields: STAFF_SORT_FIELDS,
  });
  const query = useStaffQuery(params);

  const [keyword, setKeyword] = useState(params.filters?.keyword ?? "");
  const search = useDebouncedValue(keyword, 300);
  const applySearch = useEffectEvent((value: string) => {
    if (value !== params.filters?.keyword) setFilters({ keyword: value });
  });
  useEffect(() => applySearch(search), [search]);

  const columns: DataTableColumn<Staff>[] = [
    { id: "name", header: t("name"), sortField: "name", cell: (row) => <Person name={row.name} /> },
    { id: "phone", header: t("phone"), cell: (row) => maskPhone(row.phone) },
    { id: "role", header: t("role"), cell: (row) => t(`roles.${row.role}`) },
  ];

  return (
    <>
      <Toolbar>
        <SearchInput value={keyword} onChange={(event) => setKeyword(event.target.value)} label={t("search")} />
        <SegmentedControl
          label={t("role")}
          options={[
            { value: "", label: t("all") },
            ...STAFF_ROLES.map((role) => ({ value: role as string, label: t(`roles.${role}`) })),
          ]}
          value={params.filters?.role ?? ""}
          onValueChange={(role) => setFilters({ role })}
        />
        <ToolbarActions>
          <Can permission="staff:manage">
            <StaffCreateDialog />
          </Can>
        </ToolbarActions>
      </Toolbar>
      <DataTable
        columns={columns}
        data={query.data}
        getRowId={(row) => row.id}
        sort={params.sort}
        onSortChange={setSort}
        onPageChange={setPage}
        onSizeChange={setSize}
        isLoading={query.isPending}
        isFetching={query.isFetching}
        error={query.error ? errorMessage(query.error) : null}
        onRetry={query.refetch}
        emptyTitle={t("empty")}
      />
    </>
  );
}
```

Bộ lọc, trang và cách sắp xếp nằm trên URL nên F5 và chia sẻ link không mất. Muốn bấm cả hàng để mở chi tiết thì truyền `rowHref`, đồng thời đặt một `TextLink` thật trong cột chính.

## 5. Route

```tsx
// src/app/[locale]/(app)/hr/staff/page.tsx
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { StaffListPage } from "@/features/staff";

export async function generateMetadata() {
  const t = await getTranslations("pages");
  return { title: t("staff.title") };
}

export default function Page() {
  return (
    <Suspense>
      <StaffListPage />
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

Thêm namespace `staff` vào **cả** `src/locales/vi.json` và `en.json`, cùng khoá. Khoá không chứa dấu chấm.

## 7. Kiểm tra

```bash
pnpm lint && pnpm typecheck
```

Chạy `pnpm dev`, mở trang ở cả `/` và `/en`, thử thao tác chính, rồi thử bằng tài khoản không có quyền. Xem log server: thiếu chuỗi dịch chỉ báo `MISSING_MESSAGE` ở đó. Cập nhật trạng thái trong [danh mục màn hình](screens/README.md).

Cùng thay đổi, cập nhật đặc tả màn, mục lục màn và dòng độ phủ liên quan. Khi sửa component chung, tra các màn sử dụng. Khi thay quyết định kiến trúc, lập ADR kế tiếp. Nếu yêu cầu thay đổi, cập nhật cả danh mục có mã và bản Word xuất từ đó, giữ bản Word gốc để đối chiếu.
