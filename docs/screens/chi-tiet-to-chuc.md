# Chi tiết tổ chức

Duyệt giấy tờ, khoá hoặc mở, đổi hạn mức SMS, xem gói, nhân viên, sự kiện, thanh toán và hoá đơn của một doanh nghiệp.

| Route hoặc phạm vi          | Người dùng và quyền                                            | Hiện trạng |
| --------------------------- | -------------------------------------------------------------- | ---------- |
| `/admin/organizations/[id]` | system.organization:read; duyệt cần system.organization:manage | Đã nối API |

## Luồng sử dụng

Thanh duyệt nằm trên cùng khi hồ sơ đang chờ. Từ chối và khoá phải nêu lý do. Tổ chức đang khoá có khung cảnh báo kèm lý do. Ghi nhận thanh toán và xuất hoá đơn cần `system.billing:manage` và khoá đối soát ở server.

## Nghiệm thu

[SYS-4.3-02](../requirements/unou-system-features.md#sys-4.3-02), [ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02), [ORG-3.4-04](../requirements/unou-system-features.md#org-3.4-04), [LINK-07](../requirements/unou-system-features.md#link-07)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Xác minh doanh nghiệp số 2 → trạng thái “Đã xác minh”, giấy tờ thành “Đã duyệt”.
- Từ chối không nhập lý do → bị chặn; có lý do → lưu được.
- Ghi nhận thanh toán và thêm số hoá đơn VAT.

Đã kiểm thử ngày 22/12/2026 trên trình duyệt với backend giả lập:

- Mở tổ chức đang khoá → thấy lý do và nút mở khoá.
- Khoá không nhập lý do → bị chặn; có lý do → hiện “Đã khoá”; mở khoá → về trạng thái cũ.
- Đổi hạn mức SMS → số trong khung thông tin đổi theo, có dòng trong nhật ký.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, đăng nhập quản trị viên bằng backend thật, dữ liệu mẫu:

- Xác minh tổ chức mẫu đang chờ → “Đã xác minh”, giấy tờ thành “Đã duyệt”, chấm báo trên menu mất.
- Đổi hạn mức SMS từ 10.000 thành 3.000 → thẻ thông tin và số còn lại đổi theo.
- Khoá tổ chức có lý do → hiện “Đã khoá”, lý do và nút “Mở khoá”.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Khoá, mở khoá, đổi hạn mức SMS và danh sách sự kiện dùng API đề xuất. Backend trả 404 thì các phần này ẩn đi. Tổ chức mẫu (mã từ 900.000.000) có đủ các phần ở dev và staging ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)).

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/admin/organizations/[id]/page.tsx>). Tham chiếu prototype: `#quan-tri/to-chuc/<mã>`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
