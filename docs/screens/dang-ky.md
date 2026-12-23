# Đăng ký doanh nghiệp và cộng tác viên

Doanh nghiệp tự tạo tài khoản bằng vài thông tin cơ bản, xác nhận số điện thoại bằng OTP rồi vào thẳng màn [xác minh](xac-minh-doanh-nghiep.md).

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng                 |
| ------------------ | ------------------- | -------------------------- |
| `/register`        | Khách               | Xác thực mẫu (API đề xuất) |

## Luồng sử dụng

- Tab Đăng nhập / Đăng ký ở đầu cả hai trang.
- Chọn doanh nghiệp hoặc Sale – cộng tác viên. Sale nhập thông tin cá nhân và có thể nhập mã mời ngay hoặc sau khi đăng nhập.
- Bước 1/2 cho doanh nghiệp: họ tên, số điện thoại, email, tên doanh nghiệp, loại hình (chọn một hoặc nhiều). Mã số thuế, địa chỉ, giấy tờ để sau.
- Bước 2/2: nhập mã OTP 6 số. Bản mẫu hiện mã qua toast. "Sửa thông tin" quay lại bước 1, giữ nguyên các ô.
- Xác nhận xong: tạo doanh nghiệp trạng thái Chưa xác minh, đăng nhập luôn bằng token dùng một lần, mở `/`.
- Số đã có tài khoản báo lỗi ngay ở ô số điện thoại.

## Nghiệm thu

[SYS-4.1-01](../requirements/unou-system-features.md#sys-4.1-01), [ORG-3.1-02](../requirements/unou-system-features.md#org-3.1-02)

Đã kiểm thử ngày 21/12/2026 trên trình duyệt, với backend giả lập:

- Bấm Tiếp tục khi để trống → mọi ô bắt buộc và ô loại hình báo lỗi.
- Điền đủ, chọn Lữ hành nội địa → sang bước 2, toast hiện mã → nhập mã → vào `/` với lời chào và màn xác minh, nhãn Chưa xác minh.

- Đã kiểm thử trên Edge với backend giả lập. Chọn Sale, nhập mã XANH24 và OTP, thấy trạng thái chờ duyệt. Bấm Mô phỏng duyệt, trang chủ hiện 4 tour có nút sao chép link.

## Giới hạn và phần cần chốt

- Backend chưa có API đăng ký. Khi không chạy chế độ mẫu, trang chỉ báo đăng ký chưa mở.
- Bản mẫu hỗ trợ một mã XANH24. Link giới thiệu gắn tham số `ref`. Chưa có dịch vụ ghi nhận khách giới thiệu.
- Mã OTP và hàng chờ đăng ký nằm trong bộ nhớ máy chủ Next ở chế độ mẫu, mất khi khởi động lại.

## Căn cứ

[Mã nguồn](<../../src/app/[locale]/(auth)/register/page.tsx>), [server action](../../src/features/auth/api/signup-actions.ts). Tham chiếu prototype: `#dang-ky`. [Hợp đồng backend](../api/backend-contract.md#api-đề-xuất) · [Độ phủ FE](../requirements/fe-coverage.md).
