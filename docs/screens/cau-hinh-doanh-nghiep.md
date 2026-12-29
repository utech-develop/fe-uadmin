# Cấu hình doanh nghiệp

Phòng ban, chức danh và vai trò trong sự kiện.

| Route hoặc phạm vi       | Người dùng và quyền                            | Hiện trạng |
| ------------------------ | ---------------------------------------------- | ---------- |
| `/organization/settings` | organization:read; sửa cần organization:manage | Đã nối API |

## Luồng sử dụng

Ba danh mục cạnh nhau. Mã tự tạo từ tên nếu để trống. Mỗi mục cho biết số nhân viên đang dùng. Quy định chấm công nằm ở [chấm công](cham-cong.md).

## Nghiệm thu

[ORG-3.1-03](../requirements/unou-system-features.md#org-3.1-03)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Thêm phòng ban “Phòng Điều xe” → hiện trong danh mục.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Thêm phòng ban thiếu tên → báo lỗi; điền đủ → hiện trong danh mục; trùng mã → “Mã này đã dùng cho mục khác.”

## Giới hạn và phần cần chốt

- Backend chưa có API xoá danh mục.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/organization/settings/page.tsx>). Tham chiếu prototype: `#cau-hinh/<danh mục>`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
