# fe-uadmin

App quản trị của Ovenote: doanh nghiệp, tổ chức và cá nhân quản lý sự kiện, điểm danh, thông báo, nhân sự; quản trị viên hệ thống quản lý tổ chức và tài khoản. Website công khai nằm ở repo fe-ucms.

Repo đang ở giai đoạn **base**. Đã đối chiếu mã nguồn: layout, menu theo quyền, đăng nhập, đổi và quên mật khẩu, hai ngôn ngữ, bộ component dùng chung. Các màn nghiệp vụ là trang chờ, xem [danh mục màn hình](docs/screens/README.md).

## Tra cứu tài liệu

- [Danh mục yêu cầu toàn hệ thống](docs/requirements/unou-system-features.md), [bản Word có mã](docs/requirements/unou-system-features.docx) và [độ phủ của FE quản trị](docs/requirements/fe-coverage.md).
- [Mục lục màn hình, quyền và component](docs/screens/README.md) và [đánh giá prototype](docs/danh-gia-prototype.md).
- [Mục lục ADR](docs/decisions/README.md) và [hướng dẫn thêm feature](docs/adding-a-feature.md).

## Chạy ở máy

Cần Node 24 trở lên (khuyến nghị bản trong `.nvmrc`) và pnpm 12.8.1 (nếu máy đã cài Corepack, chạy `corepack enable`).

```bash
pnpm install
cp .env.example .env.local   # rồi điền NEXTAUTH_SECRET theo hướng dẫn trong file
pnpm dev
```

Mở <http://localhost:3001>. Cổng 3001 để chạy song song với fe-ucms (3000). Bộ component: <http://localhost:3001/ui-kit>.

### Tài khoản mẫu

Mật khẩu chung là `MOCK_PASSWORD` trong `src/mock-data/users.server.ts`; trang đăng nhập cũng hiện sẵn khi không phải production.

| Tên đăng nhập | Loại tài khoản               | Thấy gì                                         |
| ------------- | ---------------------------- | ----------------------------------------------- |
| `owner`       | Doanh nghiệp, chủ tài khoản  | Toàn bộ khu vực làm việc                        |
| `manager`     | Doanh nghiệp, quản lý        | Như `owner`                                     |
| `operator`    | Doanh nghiệp, điều hành      | Như trên, không quản lý nhân sự và doanh nghiệp |
| `guide`       | Doanh nghiệp, hướng dẫn viên | Không tạo sự kiện, không xem thống kê           |
| `personal`    | Cá nhân                      | Tổng quan, sự kiện, điểm danh, thông báo        |
| `admin`       | Quản trị hệ thống            | Khu vực `/admin`                                |

## Lệnh

| Lệnh             | Việc                                    |
| ---------------- | --------------------------------------- |
| `pnpm dev`       | Chạy dev ở cổng 3001                    |
| `pnpm build`     | Build production                        |
| `pnpm start`     | Chạy bản build ở cổng 3001              |
| `pnpm lint`      | ESLint, gồm quy tắc ranh giới thư mục   |
| `pnpm typecheck` | Sinh kiểu route rồi kiểm tra TypeScript |
| `pnpm format`    | Prettier (`format:check` chỉ kiểm tra)  |

Giống fe-ucms, dự án không có unit test và E2E. Kiểm tra bằng lint, typecheck, build và thử trên trình duyệt.

## Công nghệ

Next.js 16.5.1 (App Router), React 19.3.1, TypeScript 6.0.3, Tailwind CSS 4.3.3, shadcn 4.24.1, next-auth 4.24.15, next-intl 4.17.1, TanStack Query 5.108.7, React Hook Form 7.93.0 và Zod 4.6.7. Phiên bản trực tiếp khóa trong `package.json`, cây phụ thuộc trong `pnpm-lock.yaml`.

## Cấu trúc

```text
src/
  app/        route mỏng: (auth) khung đăng nhập, (app) khung có menu, (app)/admin quản trị hệ thống
  features/   mỗi nghiệp vụ một thư mục, hiện có auth và ui-kit
  layouts/    khung trang, menu, thanh đầu trang
  shared/     ui, hooks, utils, config, i18n, api, auth
  locales/    vi.json, en.json
  mock-data/  dữ liệu mẫu khi chưa có backend
  proxy.ts    CSP, chặn route theo quyền, ngôn ngữ
docs/
  adding-a-feature.md   dựng một màn hình, có code mẫu
  screens/README.md     prototype → route → quyền → component
  decisions/            các quyết định kiến trúc (ADR)
```

Quy ước chung nằm trong `AGENTS.md` (`CLAUDE.md` import lại file này), mỗi thư mục lớn trong `src/` có `AGENTS.md` riêng.

## Biến môi trường

Kiểm tra bằng Zod khi khởi động (`src/shared/config/env.server.ts`). Tất cả chỉ đọc ở server.

| Biến                           | Bắt buộc                                          | Mục đích và nơi dùng                                                            | Ví dụ an toàn                                  |
| ------------------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------- |
| `APP_ENV`                      | Tùy chọn, mặc định `dev`                          | Chọn dev/staging/production trong cấu hình xác thực, màn đăng nhập và UI kit    | `staging`                                      |
| `NEXTAUTH_SECRET`              | Có, từ 32 ký tự                                   | next-auth ký/mã hóa phiên, proxy và server đọc phiên                            | Sinh khóa riêng bằng lệnh trong `.env.example` |
| `NEXTAUTH_URL`                 | Nên đặt khi tự triển khai, schema cho phép bỏ qua | Origin của next-auth, chọn cookie secure trong `session-cookie.ts`              | `http://localhost:3001`                        |
| `API_BASE_URL`                 | Tùy chọn                                          | `backendGet` trong `src/shared/api/backend.server.ts`, chưa có caller           | `https://api.example.com/api/v1`               |
| `NODE_ENV`                     | Framework đặt                                     | Chọn chính sách CSP theo môi trường trong `csp.ts`                              | `development`                                  |
| `NEXT_RUNTIME`                 | Framework đặt                                     | Chọn runtime Node khi kiểm tra cấu hình trong `src/instrumentation.ts`          | `nodejs`                                       |
| `VERCEL`, `VERCEL_URL`         | Nền tảng đặt trên Vercel                          | Dấu hiệu nền tảng cho cookie secure, hostname cho next-auth khi thiếu URL riêng | `1`, `example.vercel.app`                      |
| `ENABLE_EXPERIMENTAL_COREPACK` | Theo hướng dẫn triển khai Vercel                  | Chọn package manager ở bước build                                               | `1`                                            |

Chạy local cần một tiến trình Next.js. Đăng nhập dùng tài khoản mẫu phía server, các thao tác mật khẩu dùng Server Action và mất dữ liệu khi tiến trình khởi động lại. Khung trang lấy badge và hoạt động từ `getShellSummary`. Chưa cần chạy backend, cơ sở dữ liệu hay dịch vụ email kèm theo.

## Triển khai

Vercel, giống fe-ucms; không có Dockerfile.

1. Import repo, Framework Next.js, giữ lệnh build mặc định.
2. Khai báo biến ở **Project Settings → Environment Variables**: `APP_ENV` (`staging` cho Preview, `production` cho Production), `NEXTAUTH_SECRET` khác nhau cho từng môi trường, `NEXTAUTH_URL` khi có tên miền riêng, `ENABLE_EXPERIMENTAL_COREPACK=1` để dùng đúng bản pnpm.
3. Chọn Node.js 24 trở lên trong phần Build and Deployment. Vercel không đọc `.nvmrc`.

**Chưa đăng nhập được ở production** cho tới khi nối backend, vì mật khẩu tài khoản mẫu nằm trong repo ([ADR 0007](docs/decisions/0007-mock-data.md)). Preview đăng nhập bằng tài khoản mẫu, nên chưa đưa dữ liệu thật vào.

CI (`.github/workflows/ci.yml`) chạy format, lint, typecheck, build và audit cho pull request và push vào `develop`. CI sinh khóa tạm cho bước build.

## Giả định cần xác nhận

- Đăng nhập bằng tên đăng nhập và mật khẩu, không phải số điện thoại và OTP như prototype.
- Quyền của từng vai trò suy từ prototype, khai báo trong `src/mock-data/users.server.ts`. Backend sẽ là nơi quyết định.
- URL `API_BASE_URL` trong `.env.example` chép từ fe-ucms. Chưa kiểm tra backend này có phục vụ phần quản trị.
- Đường dẫn viết tiếng Anh (`/events`, `/hr/staff`) thay cho địa chỉ tiếng Việt của prototype.
- Logo, tranh trang đăng nhập và tên "Ovenote" lấy từ prototype, có thể thay ở `src/layouts/logo.tsx`, `src/layouts/auth/ha-long-art.tsx`, `src/shared/config/site.ts`.

## Đóng góp

Làm trên nhánh riêng, mở pull request vào `develop`. Commit theo Conventional Commits, ví dụ `feat(events): thêm danh sách sự kiện`. Husky chạy lint-staged và commitlint trước mỗi commit.
