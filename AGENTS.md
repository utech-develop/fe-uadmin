<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# fe-uadmin

App quản trị của Ovenote cho doanh nghiệp, tổ chức, tài khoản cá nhân và quản trị hệ thống: sự kiện, điểm danh, thông báo, nhân sự. Website công khai là repo fe-ucms. Cài đặt, biến môi trường, triển khai, giả định: `README.md`.

Đã nối backend cho phần du lịch, sự kiện và doanh nghiệp. Hồ sơ cá nhân và khu quản trị hệ thống (tổng quan, tài khoản, sự kiện, nhật ký, cài đặt) dùng API đề xuất, hiện chỉ backend giả lập trả lời. Khi backend thật trả 404, khu quản trị hiện dữ liệu mẫu ở dev và staging (ADR 0013). Mỗi thư mục dưới đây có `AGENTS.md` riêng (`CLAUDE.md` cùng chỗ chỉ import lại):
`src/app`, `src/features`, `src/layouts`, `src/shared`, `src/shared/api`, `src/shared/auth`, `src/mock-data`.

## Lệnh

- `pnpm dev` (cổng 3001, gọi `API_BASE_URL`), `pnpm dev:mock` (kèm backend giả lập ở cổng 4010, có sẵn dữ liệu), `pnpm build`. Tài khoản mẫu trong `README.md`.
- `pnpm lint` | `pnpm typecheck` | `pnpm format`
- Xong việc khi `pnpm lint && pnpm typecheck` đều qua và đã thử lại màn hình trên Claude in Chrome. Dự án chủ ý không có unit test hay E2E.
- Khi test chức năng, dùng Claude in Chrome (Chrome thật của người dùng), không dùng trình duyệt tích hợp hay bản sao dự án. Test trực tiếp trên app đang chạy ở <http://localhost:3001>. Nếu cần đăng nhập, dừng lại nhờ người dùng tự đăng nhập, chờ họ báo xong rồi test tiếp trên chính phiên đó.
- Chạy app: trước hết dùng server người dùng đang chạy ở cổng 3001. Chưa có thì chạy `pnpm dev` (cấu hình `fe-uadmin` trong `.claude/launch.json`), đăng nhập bằng tài khoản thật. Chỉ chạy `pnpm dev:mock` (`fe-uadmin-mock`) khi người dùng yêu cầu: chế độ này trỏ sang backend giả lập nên tài khoản thật không đăng nhập được, và phải nói rõ là đang chạy mock. Xong việc thì dừng server mình đã bật.

## Quy tắc chung

Quy tắc có dấu (L) do lint chặn. Gặp lỗi lint thì sửa code, không tắt rule hay thêm `eslint-disable`.

- (L) Feature không import feature khác; `src/app` chỉ import feature qua `index.ts`; `shared` và `layouts` không import feature; `src/mock-data` không import gì của app.
- (L) Không gọi `fetch` trực tiếp. Component lấy dữ liệu qua hàm trong `api/` của feature, hàm đó dùng `api` (`@/shared/api/client`). Endpoint mới phải có dòng trong `src/shared/api/bff-rules.ts` (ADR 0009).
- (L) Không dùng `localStorage`/`sessionStorage`. Phiên chỉ nằm trong cookie httpOnly do next-auth quản lý.
- (L) Không đọc `process.env` ngoài `src/shared/config`. Không dùng `NEXT_PUBLIC_*`.
- (L) `Link`, `useRouter`, `redirect` lấy từ `@/shared/i18n/navigation` để giữ ngôn ngữ trên URL.
- Trước khi viết giao diện, tìm component trong bảng ở `src/shared/AGENTS.md` và xem `/ui-kit`. Chỉ dùng token màu trong `src/app/globals.css`, không tự đặt mã màu.
- Trang có yêu cầu quyền phải có dòng trong `ROUTE_RULES` (`src/shared/auth/access.ts`). Trang không có trong bảng thì ai đăng nhập cũng mở được.
- Chuỗi hiển thị nằm trong `src/locales/vi.json` và `en.json`, hai file cùng khoá và cùng tham số ICU, khoá không chứa dấu chấm.
- Dữ liệu cá nhân trong danh sách phải che (`maskPhone`, `maskEmail`). Không log token hay dữ liệu cá nhân.
- Ngày `dd/MM/yyyy`, múi giờ `Asia/Ho_Chi_Minh`, tiền VND: dùng hàm trong `@/shared/utils/format`.
- Mọi input có label, nút chỉ có icon phải có tên, không truyền nghĩa chỉ bằng màu.
- Comment trong code viết tiếng Anh, tài liệu viết tiếng Việt. Commit theo Conventional Commits: `feat(events): ...`.

## Những chỗ cố ý, đừng "sửa"

Lý do nằm trong `docs/decisions/`. Muốn đổi thì viết ADR mới.

- `next-auth` v4, cookie tiền tố `uadmin.` (ADR 0001).
- Không bật `cacheComponents`; `style-src 'unsafe-inline'` trong CSP (ADR 0002).
- `src/proxy.ts` gọi next-intl với request gốc rồi chèn header nonce; đừng bọc request (ADR 0003).
- ESLint 9 và TypeScript 6 (ADR 0004).
- `APP_ENV=production` từ chối tài khoản mẫu (ADR 0007).
- Server tự điền `actorUserId`, `companyId`; trình duyệt không gửi (ADR 0009). Những chỗ backend còn thiếu: `docs/api/backend-contract.md`.

## Thêm màn hình

Skill `add-feature`, hoặc theo `docs/adding-a-feature.md`. Route, quyền và component của từng màn trong prototype: `docs/screens/README.md`; cập nhật bảng đó trong cùng thay đổi.

## Bảo trì tài liệu

Khi đổi hành vi, cập nhật đặc tả màn và tình huống nghiệm thu trong [mục lục màn](docs/screens/README.md). Khi độ phủ đổi, sửa dòng tương ứng trong [bảng độ phủ](docs/requirements/fe-coverage.md). Tra bảng component → màn trước khi sửa UI dùng chung. Giữ mã trong [danh mục yêu cầu](docs/requirements/unou-system-features.md) và đồng bộ bản Word có mã khi sửa danh mục. Giữ nguyên bản Word gốc. Quyết định thay thế phải có [ADR mới](docs/decisions/README.md). Ghi “Đã đối chiếu mã nguồn” cho kết luận đọc code và chỉ ghi “Đã kiểm thử” kèm thao tác, kết quả thực tế.
