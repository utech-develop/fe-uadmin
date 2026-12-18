# Chi tiết tour và lịch khởi hành

Xem một tour và quản lý các ngày đi.

| Route hoặc phạm vi | Người dùng và quyền            | Hiện trạng |
| ------------------ | ------------------------------ | ---------- |
| `/tours/[slug]`    | tour:read; sửa cần tour:manage | Đã nối API |

## Luồng sử dụng

Lịch khởi hành hiện giá người lớn, trẻ em, số chỗ đã giữ và trạng thái. Ngày mới lấy sẵn giá và số chỗ của ngày trước. Mỗi ngày có thể sửa, ngừng nhận khách hoặc huỷ; huỷ phải xác nhận.

## Nghiệm thu

[TRV-1.2-02](../requirements/unou-system-features.md#trv-1.2-02)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Thêm ngày đi không nhập ngày → báo lỗi.
- Nhập đủ → ngày mới hiện trong bảng.
- Huỷ ngày vừa thêm → trạng thái thành “Đã huỷ”.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Chưa rõ backend có báo cho khách khi huỷ ngày đi không.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/tours/[slug]/page.tsx>). Màn này không có trong prototype, được thiết kế thêm. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
