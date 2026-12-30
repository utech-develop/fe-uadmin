# Gói và thanh toán

Hạn mức đang dùng, đổi gói, mua SMS, lịch sử thanh toán và hoá đơn VAT.

| Route hoặc phạm vi      | Người dùng và quyền                  | Hiện trạng |
| ----------------------- | ------------------------------------ | ---------- |
| `/organization/billing` | billing:read; mua cần billing:manage | Đã nối API |

## Luồng sử dụng

Mở menu tài khoản trên thanh đầu trang rồi chọn Gói và thanh toán.

So sánh gói theo tháng hoặc năm. Gói nhỏ hơn mức đang dùng bị khoá kèm lý do. Mua thêm SMS theo số lượng.

Tạo đơn xong thì thanh toán bằng VietQR hoặc thẻ. Trang tự kiểm tra mỗi 5 giây và báo khi nhận được tiền.

## Nghiệm thu

[ORG-3.4-01](../requirements/unou-system-features.md#org-3.4-01), [ORG-3.4-02](../requirements/unou-system-features.md#org-3.4-02), [ORG-3.4-03](../requirements/unou-system-features.md#org-3.4-03), [ORG-3.4-04](../requirements/unou-system-features.md#org-3.4-04)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mua 1.000 SMS bằng VietQR → hiện đơn và mã QR. Quản trị viên ghi nhận thanh toán → SMS còn lại tăng từ 3.180 lên 4.180.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Số tin bằng 0 → báo lỗi, nút Mua bị khoá.
- Mua 1.000 SMS, đơn được ghi nhận thanh toán trong lúc hộp thoại đang mở → báo đã nhận tiền; đóng lại thấy SMS còn 4.180 và hoá đơn mới, không cần tải lại trang.
- Đặt gói Doanh nghiệp Plus, quản trị viên xác nhận nhận tiền → tổ chức chuyển sang gói mới.

## Giới hạn và phần cần chốt

- **Chưa thanh toán thật.**
- Chưa rõ `checkoutUrl` của VietQR là nội dung QR hay trang thanh toán.
- Đơn giá SMS chỉ biết sau khi tạo đơn.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/organization/billing/page.tsx>). Màn này không có trong prototype, được thiết kế thêm. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
