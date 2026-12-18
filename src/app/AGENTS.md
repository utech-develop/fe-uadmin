# src/app: route và layout

File ở đây mỏng: lấy tham số, đặt metadata, gọi page component của feature. Logic, form, dữ liệu nằm trong `src/features/<x>`.

- Mọi trang nằm dưới `[locale]/`. Nhóm `(app)` có menu và thanh đầu trang, `(auth)` là khung đăng nhập. `vi` không có tiền tố URL, `en` có `/en`.
- `(app)/layout.tsx` đã lo khoảng cách lề và độ rộng; trang chỉ trả nội dung, bắt đầu bằng `PageHeader`. Trang trong `hr/` đã có tiêu đề và tab từ `hr/layout.tsx`.
- Metadata của trang: `export const generateMetadata = () => pageMetadata("<khoá trong pages>")`.
- `PlaceholderPage` giữ chỗ cho màn hình chưa dựng. Khi dựng màn thì thay cả nội dung `page.tsx`, không sửa `PlaceholderPage`.
- Kiểu props dùng helper sinh bởi `next typegen`: `PageProps<"/[locale]/events/[id]">`, `LayoutProps<"/[locale]">`. `params` và `searchParams` là Promise, phải `await`.
- Chuỗi trong Server Component: `getTranslations("namespace")` từ `next-intl/server`.
- Mọi trang đều cần đăng nhập, trừ `GUEST_ONLY_PATHS` (`src/shared/auth/paths.ts`). Quyền theo trang khai báo ở `ROUTE_RULES` (`src/shared/auth/access.ts`).
- Page component dùng `useSearchParams` (danh sách có lọc) phải bọc trong `<Suspense>`.
- `error.tsx` nhận prop `retry` (không phải `reset`). Gọi `notFound()` từ `next/navigation`; trong `(app)` trang 404 vẫn giữ menu.
- `api/bff/[...path]` chỉ chuyển tiếp sang `src/shared/api/bff.server.ts`; quy tắc nằm ở `bff-rules.ts`.
- `api/auth/[...nextauth]` chỉ chuyển tiếp sang `src/shared/auth`; không thêm logic ở đây.
