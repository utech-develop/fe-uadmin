# 0004. Giữ ESLint 9 và TypeScript 6

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-15

## Bối cảnh

Lúc dựng base, ESLint 10 và TypeScript 7 đã có bản stable, nhưng:

- `eslint-plugin-react`, `eslint-plugin-jsx-a11y`, `eslint-plugin-import` (đi kèm `eslint-config-next`) chưa khai báo hỗ trợ ESLint 10.
- `typescript-eslint` chỉ hỗ trợ TypeScript `<6.1`.

## Quyết định

Dùng `eslint` 9.39 và `typescript` 6.0, khoá chính xác trong `package.json`. Không dùng `--force` hay `--legacy-peer-deps`.

## Hệ quả

Không có tính năng mới của TypeScript 7 (bản biên dịch native). `pnpm install` không cảnh báo peer dependency.

## Khi nào xem lại

Khi `eslint-config-next` và `typescript-eslint` công bố hỗ trợ ESLint 10 / TypeScript 7. Nâng từng cái một, chạy `pnpm lint && pnpm typecheck`.
