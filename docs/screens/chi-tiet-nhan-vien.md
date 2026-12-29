# Chi tiết nhân viên

Việc được giao, công tháng và lịch sắp tới của một người.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/hr/staff/[id]`   | staff:read          | Đã nối API |

## Luồng sử dụng

Thông tin liên hệ, việc được giao, lịch công của tháng và các lịch sắp tới. Chuyển tháng ngay trên trang.

## Nghiệm thu

[ORG-3.2-02](../requirements/unou-system-features.md#org-3.2-02)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở nhân viên số 4 → thấy việc, công tháng và lịch.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Mở nhân viên số 4 và số 5 → thấy việc được giao, bảng công tháng, thông tin và lịch sắp tới.

## Giới hạn và phần cần chốt

- Chưa có điểm nào cần chốt riêng cho màn này.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/hr/staff/[id]/page.tsx>). Tham chiếu prototype: `#nhan-vien/<mã>`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
