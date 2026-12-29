# Thông báo

Lời nhắc của mọi sự kiện và SMS còn lại.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/notifications`   | notification:read   | Đã nối API |

## Luồng sử dụng

Ba số liệu: chờ gửi, đã gửi, SMS còn lại. Lọc theo trạng thái. Gửi lời nhắc mới sau khi chọn sự kiện.

## Nghiệm thu

[TRV-1.5-04](../requirements/unou-system-features.md#trv-1.5-04), [SYS-4.2-03](../requirements/unou-system-features.md#sys-4.2-03), [LINK-03](../requirements/unou-system-features.md#link-03)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở trang → thấy lời nhắc của mọi sự kiện và SMS còn lại.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Mở trang sau khi hẹn hai lời nhắc → số chờ gửi và danh sách cập nhật, SMS còn lại khớp gói.

## Giới hạn và phần cần chốt

- Chưa thử gửi từ trang này; hộp thoại gửi là hộp thoại đã thử ở [thông báo của sự kiện](thong-bao-su-kien.md).
- Đây là lời nhắc gửi cho người tham gia, chưa phải hộp thư của người dùng.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/notifications/page.tsx>). Tham chiếu prototype: `#thong-bao`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
