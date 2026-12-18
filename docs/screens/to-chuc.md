# Tổ chức

Hồ sơ doanh nghiệp đang chờ duyệt.

| Route hoặc phạm vi     | Người dùng và quyền      | Hiện trạng |
| ---------------------- | ------------------------ | ---------- |
| `/admin/organizations` | system.organization:read | Đã nối API |

## Luồng sử dụng

Danh sách chờ duyệt, số lượng hiện trên menu. Doanh nghiệp đã duyệt mở bằng mã số.

## Nghiệm thu

[SYS-4.3-02](../requirements/unou-system-features.md#sys-4.3-02), [ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02), [LINK-07](../requirements/unou-system-features.md#link-07)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở danh sách chờ duyệt → mở hồ sơ.
- Backend thật chưa có dữ liệu → hiện trạng thái rỗng.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Backend chưa có API liệt kê mọi doanh nghiệp.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/admin/organizations/page.tsx>). Tham chiếu prototype: `#quan-tri/to-chuc`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
