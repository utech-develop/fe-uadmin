---
name: add-feature
description: Dựng một màn hình hoặc nghiệp vụ mới (feature) trong fe-uadmin, gồm types, API qua BFF, backend giả lập, giao diện, route, quyền, chuỗi vi/en, rồi chạy lint và typecheck. Dùng khi được yêu cầu thêm feature hoặc thay trang chờ bằng màn hình thật, ví dụ "dựng trang danh sách sự kiện".
argument-hint: <tên-feature> [mô tả ngắn hoặc đường dẫn đặc tả]
---

# Thêm feature

Yêu cầu: $ARGUMENTS

Skill này là quy trình. Cách làm và code mẫu nằm trong `docs/adding-a-feature.md`, quy tắc trong `src/features/AGENTS.md`, component trong `src/shared/AGENTS.md`.

## 1. Chốt phạm vi

Tra [yêu cầu](../../../docs/requirements/unou-system-features.md), [độ phủ](../../../docs/requirements/fe-coverage.md), [ADR](../../../docs/decisions/README.md) và [mục lục màn](../../../docs/screens/README.md) để lấy route, quyền và component đã chọn cho màn này. Rồi chỉ hỏi phần còn thiếu, gom vào một lần:

- Màn hình: danh sách, chi tiết, tạo, sửa, xoá; cái nào cần.
- Dữ liệu: các trường, trường bắt buộc, giới hạn; cột hiển thị, bộ lọc, trường sắp xếp.
- Ai được làm gì: quyền cho từng hành động, khác nhau thế nào giữa doanh nghiệp và cá nhân.
- Quy tắc nghiệp vụ nào backend kiểm tra.

Không tự đặt ra quy tắc nghiệp vụ. Chỗ chưa rõ mà vẫn phải làm thì chọn cách đơn giản nhất và ghi vào báo cáo. Nếu cần code của feature khác, chuyển phần chung xuống `src/shared` trước (`docs/decisions/0005-feature-boundaries.md`).

## 2. Đọc trước khi viết

- `docs/adding-a-feature.md`, và một feature nghiệp vụ đã có trong `src/features` nếu có. `ui-kit` không phải mẫu.
- Bảng component trong `src/shared/AGENTS.md`. Cách dùng thật nằm trong `src/features/ui-kit/components`.

## 3. Viết theo thứ tự

Sau mỗi bước, code phải biên dịch được.

1. **Types** `src/features/<x>/types/<x>.ts`: kiểu, `create<X>Schema(t)`, bộ lọc mặc định, trường sắp xếp, danh sách field của form.
2. **Endpoint**: kiểu trong `src/shared/api/contract.ts`, một dòng trong `src/shared/api/bff-rules.ts`, và phần trả lời giả lập trong `mock-api/` (không dùng dữ liệu cá nhân thật).
3. **API** `api/<x>-api.ts` gọi `api`, và `api/queries.ts`. Việc cần bí mật ở server dùng Server Action và tự kiểm tra quyền bằng `getCurrentUser()`.
4. **Chuỗi** namespace `<x>` trong cả `vi.json` và `en.json`, khoá không chứa dấu chấm.
5. **Components và pages**: dựng từ component dùng chung. Che dữ liệu cá nhân trong danh sách. Ẩn nút theo quyền bằng `<Can>`.
6. **`index.ts`**: chỉ export page component.
7. **Route**: thay nội dung `page.tsx` đang dùng `PlaceholderPage`, hoặc tạo file mới.
8. **Quyền và menu** khi route mới: `ROUTE_RULES`, `KnownPermission`, tài khoản mẫu, `src/layouts/app/navigation.ts`.

Không tắt rule lint, không thêm `eslint-disable`. Khối giao diện mới chỉ một màn dùng thì để trong feature.

## 4. Kiểm tra

```bash
pnpm lint && pnpm typecheck
```

Chạy `pnpm dev:mock`, mở trang ở `/` và `/en`, thử thao tác chính ở màn rộng và màn 375px, thử bằng tài khoản không có quyền, đọc log server tìm `MISSING_MESSAGE`.

## 5. Báo cáo

- Cập nhật đặc tả màn, bảng tra component và dòng độ phủ theo mã yêu cầu. Lập ADR mới khi thay quyết định cũ. Dùng [hướng dẫn thêm feature](../../../docs/adding-a-feature.md) làm nguồn quy trình kỹ thuật.
- Quy tắc nghiệp vụ và endpoint đã giả định, cần xác nhận.
- Kết quả từng lệnh kiểm tra, bước nào chưa chạy được.
