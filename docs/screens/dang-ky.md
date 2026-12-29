# Đăng ký doanh nghiệp và cá nhân

Khách tự tạo tài khoản bằng vài thông tin cơ bản, xác nhận bằng mã OTP rồi [đăng nhập](dang-nhap.md). Doanh nghiệp bổ sung giấy tờ sau, ở màn [xác minh](xac-minh-doanh-nghiep.md).

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng |
| ------------------ | ------------------- | ---------- |
| `/register`        | Khách               | Đã nối API |

## Luồng sử dụng

- Tab Đăng nhập / Đăng ký ở đầu cả hai trang. Số đã nhập ở trang đăng nhập được điền sẵn.
- Bước 1/2: chọn Doanh nghiệp hoặc Cá nhân; nhập họ tên, số điện thoại, email; đồng ý điều khoản sử dụng.
  - Doanh nghiệp: thêm tên và một loại hình. Mã số thuế, địa chỉ, giấy tờ để sau.
  - Cá nhân: có thể nhập mã mời của doanh nghiệp.
- Bước 2/2: nhập mã OTP 6 số. Trang ghi mã đã gửi tới email, số điện thoại hay cả hai theo `otpChannels` của backend; địa chỉ nhận được che bớt. Ở dev và staging, mã hiện qua toast khi backend trả `developmentCode`. "Sửa thông tin" quay lại bước 1, giữ nguyên các ô. "Gửi lại mã" tạo đơn mới thay đơn cũ.
- Xác nhận xong: báo đã tạo tài khoản, chuyển sang `/login` với số điện thoại điền sẵn.
- Lỗi nghiệp vụ (số đã có tài khoản, mã mời sai, mã OTP sai hoặc hết hạn) hiện nguyên câu tiếng Việt của backend. Trùng email hoặc số điện thoại lúc xác nhận có câu riêng. Lỗi nằm ngay trên nút gửi.
- Từ 901px: cột ảnh đứng yên khi cuộn, nút Tiếp tục ghim ở đáy màn hình. Màn hẹp hơn: ảnh nằm trên, cả trang cuộn, nút nằm cuối biểu mẫu.

## Nghiệm thu

[SYS-4.1-03](../requirements/unou-system-features.md#sys-4.1-03), [ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02)

Đã kiểm thử ngày 24/12/2026 trên app nối backend thật: gửi biểu mẫu trống báo lỗi ở đủ các ô bắt buộc và ô điều khoản; đổi sang Cá nhân thì ẩn tên, loại hình và hiện mã mời; bấm "Đăng ký bằng số này" từ trang đăng nhập điền sẵn số điện thoại.

Đã kiểm thử ngày 24/12/2026 bằng cách gọi thẳng các route của backend giả lập, không qua giao diện: đăng ký doanh nghiệp và cá nhân rồi đăng nhập được, số đã có tài khoản và mã sai trả 422, trùng email trả 409.

Đã kiểm thử ngày 24/12/2026 trên app nối backend thật: đăng ký một doanh nghiệp thử, xác nhận OTP, chuyển sang trang đăng nhập rồi đăng nhập được bằng số vừa đăng ký. Đăng ký bằng số đã có tài khoản hiện câu của backend và giữ nguyên các ô.

Đã kiểm thử ngày 25/12/2026 trên app nối backend thật: đăng ký một tài khoản cá nhân thử không có mã mời, xác nhận OTP rồi đăng nhập được. Chưa kiểm thử mã mời và nút Gửi lại mã trên backend thật.

Đã kiểm thử bố cục ngày 25/12/2026 trên Chrome, cửa sổ 1528×698: cuộn trang thì cột ảnh đứng yên, nút Tiếp tục luôn hiện; gửi biểu mẫu trống thì con trỏ về ô lỗi đầu tiên; chuyển ô bằng phím Tab không bị nút che; đăng ký bằng số đã có tài khoản hiện lỗi ngay trên nút. Đo thêm ở bề rộng 320, 360, 375, 905, 1280, 1366 và 1920px: không tràn ngang. Chưa kiểm thử vị trí lỗi ở bước nhập mã OTP.

## Giới hạn và phần cần chốt

- Backend không trả phiên sau khi xác nhận, nên người dùng nhận hai mã OTP: một để đăng ký, một để đăng nhập.
- Chưa có trang điều khoản sử dụng để gắn liên kết vào ô đồng ý.
- Trang chủ sale và mã mẫu `XANH24` thuộc luồng affiliate chưa chốt, hiện không có lối vào ([ADR 0014](../decisions/0014-ba-loai-tai-khoan.md)).

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(auth)/register/page.tsx>), [server action](../../src/features/auth/api/signup-actions.ts). Tham chiếu prototype: `#dang-ky`. [Độ phủ FE](../requirements/fe-coverage.md).
