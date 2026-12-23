# fe-uadmin

App quản trị của Ovenote: doanh nghiệp, tổ chức và cá nhân quản lý sự kiện, điểm danh, thông báo, nhân sự; quản trị viên hệ thống quản lý tổ chức và tài khoản. Website công khai nằm ở repo fe-ucms.

Đã dựng và nối API cho hai nhóm tính năng **Du lịch và sự kiện** và **Doanh nghiệp**. Hồ sơ cá nhân và phần quản trị hệ thống đã dựng bằng API đề xuất, hiện chỉ chạy với backend giả lập; riêng phần quản trị hệ thống hiện dữ liệu mẫu ở dev và staging khi backend chưa có API ([ADR 0013](docs/decisions/0013-du-lieu-mau-khu-quan-tri.md)), xem [danh mục màn hình](docs/screens/README.md).

## Tra cứu tài liệu

- [Danh mục yêu cầu toàn hệ thống](docs/requirements/unou-system-features.md), [bản Word có mã](docs/requirements/unou-system-features.docx) và [độ phủ của FE quản trị](docs/requirements/fe-coverage.md).
- [Mục lục màn hình, quyền và component](docs/screens/README.md) và [đánh giá prototype](docs/danh-gia-prototype.md).
- [Hợp đồng backend](docs/api/backend-contract.md): giá trị hợp lệ, API còn thiếu, điều cần làm rõ.
- [Mục lục ADR](docs/decisions/README.md) và [hướng dẫn thêm feature](docs/adding-a-feature.md).

## Chạy ở máy

Cần Node 24 trở lên (khuyến nghị bản trong `.nvmrc`) và pnpm 12.30.1 (nếu máy đã cài Corepack, chạy `corepack enable`).

```bash
pnpm install
cp .env.example .env.local   # rồi điền NEXTAUTH_SECRET theo hướng dẫn trong file
pnpm dev:mock                # có sẵn dữ liệu, không cần backend
```

`pnpm dev` đăng nhập bằng số điện thoại và OTP 6 chữ số qua SMS qua `API_BASE_URL`. `pnpm dev:mock` dùng tài khoản mẫu với backend local.

Mở <http://localhost:3001>. Cổng 3001 để chạy song song với fe-ucms (3000). Bộ component: <http://localhost:3001/ui-kit>.

### Tài khoản mẫu

Trong chế độ mẫu, mở `/register` để tạo doanh nghiệp hoặc tài khoản Sale – cộng tác viên. Dùng mã mời `XANH24`, nhập OTP hiển thị trên trang rồi chọn **Mô phỏng duyệt** để xem tour. Tài khoản `newcompany` dùng để kiểm tra menu trước khi xác minh.

Để thử luồng quản trị trong `pnpm dev:mock`, nhập `0900000001`; bước xác minh hiển thị toast chứa mã mô phỏng, mã có hiệu lực 120 giây. Để thử các vai trò bên dưới, mở **Tài khoản mẫu theo vai trò**. Mật khẩu chung là `MOCK_PASSWORD` trong `src/mock-data/users.server.ts`; trang đăng nhập cũng hiện sẵn khi chạy chế độ mẫu.

| Tên đăng nhập | Loại tài khoản               | Thấy gì                                                          |
| ------------- | ---------------------------- | ---------------------------------------------------------------- |
| `owner`       | Doanh nghiệp, chủ tài khoản  | Toàn bộ khu vực làm việc                                         |
| `manager`     | Doanh nghiệp, quản lý        | Như `owner`                                                      |
| `operator`    | Doanh nghiệp, điều hành      | Như trên, không quản lý nhân sự và doanh nghiệp                  |
| `guide`       | Doanh nghiệp, hướng dẫn viên | Không tạo sự kiện; không xem thống kê, tour, đặt chỗ, thanh toán |
| `personal`    | Cá nhân                      | Tổng quan, sự kiện, điểm danh, thông báo                         |
| `admin`       | Quản trị hệ thống            | Khu vực `/admin`                                                 |

## Lệnh

| Lệnh             | Việc                                                          |
| ---------------- | ------------------------------------------------------------- |
| `pnpm dev`       | Chạy dev ở cổng 3001                                          |
| `pnpm dev:mock`  | Chạy dev kèm backend giả lập (cổng 4010), dữ liệu mất khi tắt |
| `pnpm build`     | Build production                                              |
| `pnpm start`     | Chạy bản build ở cổng 3001                                    |
| `pnpm lint`      | ESLint, gồm quy tắc ranh giới thư mục                         |
| `pnpm typecheck` | Sinh kiểu route rồi kiểm tra TypeScript                       |
| `pnpm format`    | Prettier (`format:check` chỉ kiểm tra)                        |

Giống fe-ucms, dự án không có unit test và E2E. Kiểm tra bằng lint, typecheck, build và thử trên trình duyệt.

## Công nghệ

Next.js 16.5.1 (App Router), React 19.3.1, TypeScript 6.0.3, Tailwind CSS 4.3.3, shadcn 4.24.1, next-auth 4.24.15, next-intl 4.17.1, TanStack Query 5.108.7, React Hook Form 7.93.0 và Zod 4.6.7. Phiên bản trực tiếp khóa trong `package.json`, cây phụ thuộc trong `pnpm-lock.yaml`.

## Cấu trúc

```text
src/
  app/        route mỏng: (auth) khung đăng nhập, (app) khung có menu, (app)/admin quản trị hệ thống
  features/   mỗi nghiệp vụ một thư mục: auth, events, tours, hr, organization, ui-kit
  layouts/    khung trang, menu, thanh đầu trang
  shared/     ui, hooks, utils, config, i18n, api, auth
  locales/    vi.json, en.json
  mock-data/  tài khoản đăng nhập mẫu
  proxy.ts    CSP, chặn route theo quyền, ngôn ngữ
mock-api/   backend giả lập cho `pnpm dev:mock`, kèm dữ liệu mẫu cho khu quản trị ở dev và staging (ADR 0013)
docs/
  adding-a-feature.md   dựng một màn hình, có code mẫu
  screens/README.md     prototype → route → quyền → component
  decisions/            các quyết định kiến trúc (ADR)
```

Quy ước chung nằm trong `AGENTS.md` (`CLAUDE.md` import lại file này), mỗi thư mục lớn trong `src/` có `AGENTS.md` riêng.

## Biến môi trường

Kiểm tra bằng Zod khi khởi động (`src/shared/config/env.server.ts`). Tất cả chỉ đọc ở server.

| Biến                           | Bắt buộc                                            | Mục đích và nơi dùng                                                            | Ví dụ an toàn                                  |
| ------------------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------- |
| `APP_ENV`                      | Tùy chọn, mặc định `dev`                            | Chọn dev/staging/production trong cấu hình xác thực, màn đăng nhập và UI kit    | `staging`                                      |
| `NEXTAUTH_SECRET`              | Có, từ 32 ký tự                                     | next-auth ký/mã hóa phiên, proxy và server đọc phiên                            | Sinh khóa riêng bằng lệnh trong `.env.example` |
| `NEXTAUTH_URL`                 | Nên đặt khi tự triển khai, schema cho phép bỏ qua   | Origin của next-auth, chọn cookie secure trong `session-cookie.ts`              | `http://localhost:3001`                        |
| `AUTH_MODE`                    | Mặc định `backend`                                  | `dev:mock` đặt `mock` cho backend loopback. Production luôn dùng backend.       | `backend`                                      |
| `API_BASE_URL`                 | Có, để các màn nghiệp vụ chạy                       | Địa chỉ backend, dùng trong `src/shared/api/backend.server.ts`                  | `https://api.example.com/api/v1`               |
| `BACKEND_USER_IDS`             | Tùy chọn                                            | Id trong backend của từng tài khoản mẫu                                         | `admin:1,owner:2`                              |
| `BACKEND_COMPANY_ID`           | Tùy chọn                                            | Id doanh nghiệp của các tài khoản mẫu                                           | `1`                                            |
| `BACKEND_SETTLEMENT_KEY`       | Khi quản trị viên ghi nhận thanh toán, xuất hoá đơn | Gửi kèm ở header `X-Settlement-Key`. Là bí mật                                  | Lấy từ bên quản lý backend                     |
| `NODE_ENV`                     | Framework đặt                                       | Chọn chính sách CSP theo môi trường trong `csp.ts`                              | `development`                                  |
| `NEXT_RUNTIME`                 | Framework đặt                                       | Chọn runtime Node khi kiểm tra cấu hình trong `src/instrumentation.ts`          | `nodejs`                                       |
| `VERCEL`, `VERCEL_URL`         | Nền tảng đặt trên Vercel                            | Dấu hiệu nền tảng cho cookie secure, hostname cho next-auth khi thiếu URL riêng | `1`, `example.vercel.app`                      |
| `ENABLE_EXPERIMENTAL_COREPACK` | Theo hướng dẫn triển khai Vercel                    | Chọn package manager ở bước build                                               | `1`                                            |

NextAuth giữ Bearer token trong cookie phiên mã hoá. BFF dùng token và id do backend xác nhận. Quên, đặt lại và đổi mật khẩu chỉ có trong chế độ mẫu. Xem [ADR 0011](docs/decisions/0011-admin-otp.md).

## Triển khai

Vercel, giống fe-ucms; không có Dockerfile.

1. Import repo, Framework Next.js, giữ lệnh build mặc định.
2. Khai báo biến ở **Project Settings → Environment Variables**: `APP_ENV` (`staging` cho Preview, `production` cho Production), `NEXTAUTH_SECRET` khác nhau cho từng môi trường, `NEXTAUTH_URL` khi có tên miền riêng, `ENABLE_EXPERIMENTAL_COREPACK=1` để dùng đúng bản pnpm.
3. Chọn Node.js 24 trở lên trong phần Build and Deployment. Vercel không đọc `.nvmrc`.

Production dùng tài khoản quản trị do backend cấp. Đặt `API_BASE_URL` tới backend HTTPS có nhóm API `auth-admin`.

CI (`.github/workflows/ci.yml`) chạy format, lint, typecheck, build và audit cho pull request và push vào `develop`. CI sinh khóa tạm cho bước build.

## Giả định cần xác nhận

- Luồng quản trị yêu cầu OTP qua SMS. Việc giao SMS tới số điện thoại thật cần kiểm thử với tài khoản được cấp.
- API quản trị trả loại tài khoản. FE áp dụng bộ quyền quản trị hệ thống cho loại `ADMIN`; cần xác nhận khi backend có vai trò chi tiết.
- Giá trị trạng thái và một số quy tắc của backend là suy đoán, liệt kê trong [hợp đồng backend](docs/api/backend-contract.md).
- Chủ doanh nghiệp đổi gói và mua SMS; quản lý chỉ xem; điều hành và hướng dẫn viên không thấy phần thanh toán.
- Đường dẫn viết tiếng Anh (`/events`, `/hr/staff`) thay cho địa chỉ tiếng Việt của prototype.
- Banner đăng nhập dùng ảnh `public/images/ma-pi-leng.jpg`, được chọn trong `src/layouts/auth/auth-layout.tsx`. Logo và tên "Ovenote" lấy từ prototype, có thể thay ở `src/layouts/logo.tsx` và `src/shared/config/site.ts`.

## Đóng góp

Làm trên nhánh riêng, mở pull request vào `develop`. Commit theo Conventional Commits, ví dụ `feat(events): thêm danh sách sự kiện`. Husky chạy lint-staged và commitlint trước mỗi commit.
