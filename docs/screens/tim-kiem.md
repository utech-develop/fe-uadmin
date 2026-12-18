# Tìm kiếm

Tìm sự kiện và người tham gia từ thanh đầu trang.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/search`          | event:read          | Đã nối API |

## Luồng sử dụng

Từ khoá nằm trong `q` trên URL. Tìm không dấu, theo tên, mã, mã vé hoặc từ 4 chữ số của số điện thoại. Kết quả chia nhóm: sự kiện, người tham gia, tour, nhân viên.

## Nghiệm thu

[FE-EVT-013](../requirements/unou-system-features.md#fe-evt-013)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Gõ “ha long” không dấu → ra sự kiện và tour Hạ Long.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Nhóm người tham gia hiện 20 kết quả đầu, nhóm khác 10. Số đếm là tổng số khớp.
- Backend chưa có API tìm kiếm, nên app đọc danh sách rồi lọc.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/search/page.tsx>). Tham chiếu prototype: `ô tìm trên thanh đầu trang`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
