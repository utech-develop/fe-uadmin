# 0017. Dùng companyId từ kết quả xác minh làm dự phòng

- Trạng thái: Đã chấp nhận
- Ngày: 29/12/2026

## Bối cảnh

Tài khoản doanh nghiệp cần `companyId` để mở khu vực làm việc. Backend trả thông tin tài khoản trong cả `auth/admin/verify` và `auth/admin/me`; một số phiên bản có thể trả `companyId` ở kết quả xác minh nhưng bỏ sót trường này ở `/me`.

## Quyết định

Ưu tiên `companyId` trong `/me`. Nếu trường này vắng mặt hoặc null, dùng `companyId` từ kết quả `auth/admin/verify` trong cùng lần xác thực. Cả hai nguồn đều là phản hồi server đã xác thực; không nhận `companyId` từ trình duyệt. Nếu cả hai đều thiếu, giữ trạng thái khu vực doanh nghiệp chưa khả dụng và chỉ cấp `overview:read`.

## Hệ quả

FE có thể mở khu vực doanh nghiệp khi `/verify` đã trả liên kết doanh nghiệp, dù `/me` chưa trả. Backend vẫn cần trả `companyId` nhất quán từ cả hai endpoint, đặc biệt để refresh phiên cập nhật hồ sơ đúng.

## Khi nào xem lại

Khi backend luôn trả `companyId` từ `/me`, hoặc chuyển sang tự xác định doanh nghiệp từ token.
