# Tour

Tour của doanh nghiệp đang đăng trên cổng du lịch.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/tours`           | tour:read           | Đã nối API |

## Luồng sử dụng

Mỗi dòng có thời lượng, ngày đi gần nhất, giá từ và trạng thái. Doanh nghiệp chưa xác minh thấy cảnh báo và đường tới [hồ sơ](ho-so-doanh-nghiep.md), không đăng tour được.

## Nghiệm thu

[TRV-1.2-01](../requirements/unou-system-features.md#trv-1.2-01), [LINK-01](../requirements/unou-system-features.md#link-01)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở danh sách → mở chi tiết tour.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- **Tour nháp và tour chờ duyệt chỉ hiện trong phiên vừa tạo**, vì backend chưa có API liệt kê tour của công ty. Trang có ghi chú điều này.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/tours/page.tsx>). Màn này không có trong prototype, được thiết kế thêm. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
