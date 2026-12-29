# Chấm công

Công hôm nay, bảng công tháng, đơn từ và quy định.

| Route hoặc phạm vi | Người dùng và quyền                        | Hiện trạng |
| ------------------ | ------------------------------------------ | ---------- |
| `/hr/attendance`   | attendance:read; sửa cần attendance:manage | Đã nối API |

## Luồng sử dụng

Bốn phần trong một trang, chọn bằng `view` trên URL: hôm nay, bảng công tháng (X, H, M, T, P, V), đơn từ, quy định. Sửa công và từ chối đơn phải có lý do. Bảng tháng xuất được Excel.

Công của ngày đi tour do backend tính từ giờ điểm danh, app hiện nguồn của từng công.

Doanh nghiệp chấm vào, chấm ra thay nhân viên ngay trên hàng ở phần Hôm nay, theo giờ của server. Ở phần Đơn từ có nút Tạo đơn thay nhân viên; đơn vẫn chờ duyệt. Chỉ nhân viên đang làm mới chấm công và có đơn được.

## Nghiệm thu

[ORG-3.2-03](../requirements/unou-system-features.md#org-3.2-03), [ORG-3.2-04](../requirements/unou-system-features.md#org-3.2-04), [ORG-3.2-05](../requirements/unou-system-features.md#org-3.2-05), [ORG-3.2-06](../requirements/unou-system-features.md#org-3.2-06), [LINK-06](../requirements/unou-system-features.md#link-06)

Đã kiểm thử ngày 17/12/2026 trên trình duyệt, với backend giả lập trừ khi ghi khác:

- Duyệt một đơn, từ chối một đơn có lý do → số đơn chờ về 0.
- Sửa công của một người → nguồn đổi thành “Sửa tay”.
- Đổi số phút được trễ → lưu được.
- Xuất bảng công tháng → nhận tệp Excel.

Phiên thiếu quyền nhập URL trực tiếp → chuyển đến [trang thiếu quyền](thieu-quyen.md).

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome, bản build chạy với backend giả lập:

- Chấm vào → “Đang làm”; chấm ra → đủ công. Sửa công thiếu lý do → báo lỗi; có lý do → “Sửa tay”.
- Tạo đơn: để trống, giờ kết thúc trước giờ bắt đầu → báo lỗi; điền đủ → đơn vào nhóm Chờ duyệt.
- Từ chối thiếu lý do → báo lỗi; có lý do → hiện phản hồi trong đơn. Duyệt → “Đã duyệt”, số đơn chờ giảm.
- Quy định: cho phép muộn quá 180 phút, giờ kết thúc trước giờ bắt đầu → báo lỗi; giá trị đúng → lưu được.

## Giới hạn và phần cần chốt

- Đã đối chiếu mã nguồn ngày 29/12/2026: chấm vào, chấm ra, tạo đơn, duyệt đơn bằng mã nhân viên của chủ doanh nghiệp. Chưa thử trên backend thật vì tài khoản doanh nghiệp chưa có `companyId` trên backend thật.
- Chưa kiểm chứng phép tính công từ giờ điểm danh trên backend thật.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(app)/hr/attendance/page.tsx>). Tham chiếu prototype: `#cham-cong, /bang-cong, /don-tu`. [Hợp đồng backend](../api/backend-contract.md) · [Độ phủ FE](../requirements/fe-coverage.md).
