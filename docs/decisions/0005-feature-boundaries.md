# 0005. Chia theo feature, lint chặn import chéo

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-15

## Bối cảnh

App sẽ có nhiều nghiệp vụ (sự kiện, điểm danh, thông báo, nhân sự, quản trị hệ thống…), do nhiều người và AI cùng viết. Nếu các nghiệp vụ import lẫn nhau, sửa một chỗ sẽ kéo theo nhiều chỗ khác.

## Quyết định

- Cấu trúc `src/app` (route mỏng), `src/features/<x>`, `src/layouts`, `src/shared`, `src/locales`, `src/mock-data`.
- `eslint-plugin-boundaries` (`boundaries/dependencies`, mặc định cấm) chỉ cho phép:
  - `app` → `features/<x>/index.ts`, `layouts`, `shared`, `locales`, `mock-data`;
  - `feature` → chính nó, `shared`, `locales`, `mock-data`;
  - `layouts` → `layouts`, `shared`, `locales`;
  - `shared` → `shared`, `locales`, `mock-data`;
  - `mock-data` → `mock-data`;
  - `proxy.ts`, `instrumentation.ts` → `shared`.

## Hệ quả

- Hai feature cần chung một thứ thì chuyển nó xuống `shared`, kể cả khi chỉ là một kiểu dữ liệu.
- Muốn feature A hiện thông tin của feature B (ví dụ trang sự kiện hiện danh sách nhân viên) thì ghép ở tầng `app` hoặc tách phần dùng chung xuống `shared`.
- Thêm thư mục cấp cao mới trong `src/` phải khai báo trong `boundaries/elements`, nếu không lint sẽ chặn mọi import tới nó.

## Khi nào xem lại

Khi số feature đủ lớn để cần tầng trung gian (ví dụ `entities/` theo Feature-Sliced Design).
