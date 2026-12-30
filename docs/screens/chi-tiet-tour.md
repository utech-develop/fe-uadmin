# Chi tiết tour và lịch khởi hành

Xem một tour và quản lý các ngày đi.

| Route hoặc phạm vi | Người dùng và quyền            | Hiện trạng |
| ------------------ | ------------------------------ | ---------- |
| `/tours/[slug]`    | tour:read; sửa cần tour:manage | Đã nối API |

## Luồng sử dụng

Đầu trang: mã, trạng thái, thông tin tóm tắt, nút Sửa tour, Tạm ẩn/Hiện lại, Sao chép link, Phát hành (khi checklist phát hành đủ và doanh nghiệp đã xác minh); lời nhắc khi tạm ẩn. Tour tạm ẩn không có nút Sửa: backend chỉ cho sửa sau khi hiện lại. Bốn tab có URL riêng: Thông tin (ảnh, lịch trình, dịch vụ, chính sách huỷ, checklist phát hành), Lịch khởi hành, Giữ chỗ, Yêu cầu báo giá.

“Tạo đoàn” tạo sự kiện cho ngày đó rồi thêm từng điểm dừng theo lịch trình tour; điểm nào lỗi thì báo số điểm còn thiếu, đoàn vẫn giữ. Lịch khởi hành hiện giá, thanh chỗ đã giữ, trạng thái chỗ (còn nhiều, sắp hết, đầy, đóng, huỷ) và đoàn (mở đoàn hoặc Tạo đoàn). Thêm được nhiều ngày một lần, kể cả "Thêm 4 tuần tiếp theo"; giá và số chỗ lấy từ ngày mở bán gần nhất. Ngày đã qua gom lại ở cuối. Mỗi ngày có thể sửa, đóng/mở bán hoặc huỷ; huỷ phải xác nhận.

## Nghiệm thu

[TRV-1.2-02](../requirements/unou-system-features.md#trv-1.2-02)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Thêm ngày đi không nhập ngày → báo lỗi.
- Nhập đủ → ngày mới hiện trong bảng.
- Huỷ ngày vừa thêm → trạng thái thành “Đã huỷ”.
- Ngày 21/12/2026: tab Thông tin và Lịch khởi hành của `sa-pa-fansipan-3n2d` hiện đủ; thêm 5 ngày bằng "Thêm 4 tuần tiếp theo" thành công. Tab Giữ chỗ hiện số theo nhóm (121 giữ chỗ), tab Yêu cầu báo giá hiện 2 yêu cầu đang xử lý.

Đã chạy thử ngày 27/12/2026 bằng lệnh gọi thẳng backend giả lập: phát hành bản nháp → đã phát hành; phát hành lần hai bị từ chối; tạm ẩn rồi sửa bị từ chối; hiện lại thành công.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Phát hành bản nháp → “Đã phát hành”. Tạm ẩn → mất nút Sửa, có lời nhắc; hiện lại → về “Đã phát hành”.
- Ngày đi đã qua → báo lỗi; thêm 5 ngày một lần; sửa số chỗ, đóng bán, huỷ ngày đi → bảng đổi ngay.

## Giới hạn và phần cần chốt

- Chưa rõ backend có báo cho khách khi huỷ ngày đi không.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/tours/[slug]/page.tsx>). Màn này không có trong prototype, được thiết kế thêm. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
