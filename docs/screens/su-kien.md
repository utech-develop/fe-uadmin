# Sự kiện

Tìm và lọc sự kiện của đơn vị.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/events`          | event:read          | Đã nối API |

## Luồng sử dụng

Lọc theo thời điểm (đang diễn ra, sắp diễn ra, đã kết thúc), tìm không dấu theo tên, mã và điểm tập trung. Bộ lọc nằm trên URL. Bấm cả hàng để mở [chi tiết](chi-tiet-su-kien.md).

## Nghiệm thu

[TRV-1.4-01](../requirements/unou-system-features.md#trv-1.4-01)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở danh sách ở màn rộng, màn 375px và bản `/en` → đủ dữ liệu, trang không tràn ngang.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Backend chưa có API sửa, huỷ hay xoá sự kiện.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/events/page.tsx>). Tham chiếu prototype: `#chuong-trinh`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
