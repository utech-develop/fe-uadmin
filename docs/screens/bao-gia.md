# Yêu cầu báo giá

Nhóm muốn đi riêng gửi yêu cầu từ tour bật "Nhận tour riêng". Doanh nghiệp báo giá, theo dõi chốt, đặt cọc và tạo đoàn.

| Route hoặc phạm vi                                | Người dùng và quyền | Hiện trạng |
| ------------------------------------------------- | ------------------- | ---------- |
| `/quotes`, `/quotes/[id]`, `/tours/[slug]/quotes` | booking:manage      | Đã nối API |

## Luồng sử dụng

- Danh sách chia theo nhóm trạng thái (mặc định Chưa báo giá), tìm theo mã, tên, số điện thoại; menu có số yêu cầu mới.
- Chi tiết: thông tin yêu cầu, cảnh báo chờ quá 12 giờ, hết hạn hoặc mất khách. Soạn báo giá: cách tính (theo người hoặc trọn gói), giá người lớn, trẻ em, hạn báo giá, tiền cọc; tổng và tiền cọc tự tính.
- Sau khi gửi: Khách đồng ý → Đã nhận cọc → Tạo đoàn (mở sự kiện điều hành). Mất khách phải chọn lý do. Mỗi lần sửa giá là một phiên bản.

## Nghiệm thu

Đã kiểm thử ngày 21/12/2026 trên trình duyệt, với backend giả lập: mở YC-2609 → gửi trống báo lỗi → nhập giá 1.050.000/750.000 ra tổng 15.600.000, cọc 4.680.000 → gửi → khách đồng ý → nhận cọc → tạo đoàn XT-NB1N-R2601, hiện nút Mở đoàn.

Đã chạy thử ngày 27/12/2026 bằng lệnh gọi thẳng backend giả lập: yêu cầu mới → gửi báo giá → khách đồng ý → nhận cọc → tạo đoàn; đổi trạng thái sai thứ tự bị từ chối.

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- YC-2609: gửi trống, hạn báo giá sau ngày đi → báo lỗi; nhập giá → gửi → khách đồng ý → nhập số cọc đã nhận → tạo đoàn XT-NB1N-R0302 đủ 5 điểm dừng.
- YC-2611: đánh dấu không thành phải chọn lý do → “Không thành”.

## Giới hạn và phần cần chốt

- Đã đối chiếu mã nguồn backend. Chưa chạy được trên backend thật vì tài khoản doanh nghiệp chưa có `companyId`.
- Backend không gửi báo giá cho khách qua SMS hay email (đã đối chiếu mã nguồn ngày 29/12/2026). Trang nhắc người dùng tự báo cho khách.
- Chưa có yêu cầu nào trong danh mục yêu cầu cho luồng này; cần bổ sung mã.

## Căn cứ

[Mã nguồn](../../src/features/tours/pages/quote-detail-page.tsx). Tham chiếu prototype: `#bao-gia`. [Hợp đồng backend](../api/backend-contract.md).
