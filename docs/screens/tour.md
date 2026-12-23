# Tour

Tour của doanh nghiệp đang đăng trên cổng du lịch.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/tours`           | tour:read           | Đã nối API |

## Luồng sử dụng

Đầu trang có số tour đang bán và số giữ chỗ chờ xác nhận. Lọc theo nhóm trạng thái (tất cả, đã phát hành, bản nháp gồm chờ duyệt và cần sửa, tạm ẩn), tìm theo tên hoặc mã, và "Lọc nâng cao" (điểm đến, loại tour, nơi khởi hành, cách bán, thời lượng, khoảng giá, khoảng ngày đi, còn chỗ, có giữ chỗ chờ, sắp xếp). Bộ lọc nâng cao chỉ áp dụng khi bấm Xong và hiện thành chip gỡ được. Mỗi dòng có ảnh, thời lượng, giá từ, số ngày đi, giữ chỗ chờ và trạng thái. Doanh nghiệp chưa xác minh thấy cảnh báo và đường tới [xác minh](xac-minh-doanh-nghiep.md).

## Nghiệm thu

[TRV-1.2-01](../requirements/unou-system-features.md#trv-1.2-01), [LINK-01](../requirements/unou-system-features.md#link-01)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Mở danh sách → mở chi tiết tour.
- Ngày 21/12/2026: số liệu đầu trang, nhóm trạng thái và bảng lọc nâng cao hiện đúng; giá từ lớn hơn giá đến báo lỗi.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

## Giới hạn và phần cần chốt

- Danh sách mọi trạng thái dùng API đề xuất `GET tours/companies/me`. Backend thật chưa có: khi đó chỉ hiện tour đã đăng, tour nháp chỉ thấy trong phiên vừa tạo.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/tours/page.tsx>). Màn này không có trong prototype, được thiết kế thêm. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
