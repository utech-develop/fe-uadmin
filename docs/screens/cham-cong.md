# Chấm công

Công hôm nay, bảng công tháng, đơn từ và quy định.

| Route hoặc phạm vi | Người dùng và quyền                        | Hiện trạng |
| ------------------ | ------------------------------------------ | ---------- |
| `/hr/attendance`   | attendance:read; sửa cần attendance:manage | Đã nối API |

## Luồng sử dụng

Bốn phần trong một trang, chọn bằng `view` trên URL: hôm nay, bảng công tháng (X, H, M, T, P, V), đơn từ, quy định. Sửa công và từ chối đơn phải có lý do. Bảng tháng xuất được Excel.

Công của ngày đi tour do backend tính từ giờ điểm danh, app hiện nguồn của từng công.

## Nghiệm thu

[ORG-3.2-03](../requirements/unou-system-features.md#org-3.2-03), [ORG-3.2-04](../requirements/unou-system-features.md#org-3.2-04), [ORG-3.2-05](../requirements/unou-system-features.md#org-3.2-05), [ORG-3.2-06](../requirements/unou-system-features.md#org-3.2-06), [LINK-06](../requirements/unou-system-features.md#link-06)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Duyệt một đơn, từ chối một đơn có lý do → số đơn chờ về 0.
- Sửa công của một người → nguồn đổi thành “Sửa tay”.
- Đổi số phút được trễ → lưu được.
- Xuất bảng công tháng → nhận tệp Excel.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Chưa kiểm chứng phép tính công từ giờ điểm danh trên backend thật.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/hr/attendance/page.tsx>). Tham chiếu prototype: `#cham-cong, /bang-cong, /don-tu`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
