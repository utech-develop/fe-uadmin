# Phân công của sự kiện

Giai đoạn chuẩn bị, việc của từng người, hạn xong và ban tổ chức.

| Route hoặc phạm vi      | Người dùng và quyền               | Hiện trạng |
| ----------------------- | --------------------------------- | ---------- |
| `/events/[code]/phases` | event:read; thêm cần event:update | Đã nối API |

## Luồng sử dụng

Thanh tiến độ cho biết việc xong, đang làm, cần làm. Việc xếp theo giai đoạn, việc trễ hạn được đánh dấu. Đổi trạng thái ngay trên dòng.

Khi giao việc, app cảnh báo nếu người được chọn bận vào ngày đến hạn.

## Nghiệm thu

[TRV-1.4-03](../requirements/unou-system-features.md#trv-1.4-03), [LINK-02](../requirements/unou-system-features.md#link-02)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Thêm giai đoạn → giao việc trong giai đoạn đó → việc hiện đúng nhóm.
- Đổi một việc từ “Cần làm” sang “Xong” → số đếm và thanh tiến độ cập nhật.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Giai đoạn có ngày kết thúc trước ngày bắt đầu → báo lỗi. Giao việc cho người đang có lịch vào ngày đến hạn → hiện cảnh báo, vẫn giao được.

## Giới hạn và phần cần chốt

- Backend chưa có API sửa, xoá giai đoạn và việc.
- Chưa rõ `assigneeId` là id nhân viên hay id người dùng.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/events/[code]/phases/page.tsx>). Tham chiếu prototype: `#chuong-trinh/<mã>/giai-doan`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
