# Chi tiết tổ chức

Duyệt giấy tờ, xem gói, nhân viên, thanh toán và hoá đơn của một doanh nghiệp.

| Route hoặc phạm vi          | Người dùng và quyền                                            | Hiện trạng |
| --------------------------- | -------------------------------------------------------------- | ---------- |
| `/admin/organizations/[id]` | system.organization:read; duyệt cần system.organization:manage | Đã nối API |

## Luồng sử dụng

Thanh duyệt nằm trên cùng khi hồ sơ đang chờ. Từ chối phải nêu lý do. Ghi nhận thanh toán và xuất hoá đơn cần `system.billing:manage` và khoá đối soát ở server.

## Nghiệm thu

[SYS-4.3-02](../requirements/unou-system-features.md#sys-4.3-02), [ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02), [ORG-3.4-04](../requirements/unou-system-features.md#org-3.4-04), [LINK-07](../requirements/unou-system-features.md#link-07)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Xác minh doanh nghiệp số 2 → trạng thái “Đã xác minh”, giấy tờ thành “Đã duyệt”.
- Từ chối không nhập lý do → bị chặn; có lý do → lưu được.
- Ghi nhận thanh toán và thêm số hoá đơn VAT.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Backend chưa có API khoá hoặc mở doanh nghiệp.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/admin/organizations/[id]/page.tsx>). Tham chiếu prototype: `#quan-tri/to-chuc/<mã>`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
