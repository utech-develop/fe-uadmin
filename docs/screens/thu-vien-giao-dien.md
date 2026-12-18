# Thư viện giao diện

Xem và thử component với dữ liệu minh họa.

| Route hoặc phạm vi | Người dùng và quyền            | Hiện trạng      |
| ------------------ | ------------------------------ | --------------- |
| `/ui-kit`          | Đã đăng nhập, ngoài production | Đã có giao diện |

## Luồng sử dụng

Mở trực tiếp bằng tài khoản đã đăng nhập ở dev hoặc staging. `PageHeader` đứng trước các phần cơ bản, tương tác, dữ liệu và form.

Mẫu ở `src/features/ui-kit/components` dùng dữ liệu trong `src/features/ui-kit/data/samples.ts`. Có ví dụ `DataTable` đang tải và rỗng. Thay bộ lọc, đóng hộp thoại hay hiện toast là tương tác minh họa.

## Nghiệm thu

[FE-NAV-004](../requirements/unou-system-features.md#fe-nav-004)

Phiên hợp lệ ở dev → mở `/ui-kit` và bấm nút hiện toast → thấy thẻ trắng có dấu tích xanh lá và thanh thời gian cùng màu ở cạnh dưới. Các thẻ xếp dọc ở góc trên bên phải, mỗi thẻ có nút đóng trong góc phải phía trên. Toast thông tin dùng xanh dương, cảnh báo dùng vàng và lỗi dùng đỏ theo bảng màu chung. Ở production, khi qua được cổng phiên → route gọi `notFound()`.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](../../src/features/ui-kit/pages/ui-kit-page.tsx). Các thao tác minh họa chỉ thay đổi trạng thái tại chỗ. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).

Toast mặc định có thanh chuyển màu; toast đang tải dùng thanh tĩnh.

Đã kiểm thử trên trình duyệt với backend mô phỏng. Gửi OTP hiển thị thẻ trắng có biểu tượng xanh lá và thanh thời gian thu ngắn. Bấm × đóng được toast OTP.

Đã kiểm thử trên trình duyệt: toast OTP một dòng cao 44 px, chỉ có nút ×. Nút có padding 0, nền trong suốt cả khi hover và bấm đóng được.
