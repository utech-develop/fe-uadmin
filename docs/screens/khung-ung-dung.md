# Điều hướng và phiên

Chỉ thấy mục menu phù hợp và có thể đăng xuất về màn đăng nhập.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng      |
| ------------------ | ------------------- | --------------- |
| Theo trang đang mở | Đã đăng nhập        | Đã có giao diện |

## Luồng sử dụng

Mọi trang trong `(app)` dùng `AppLayout`. `Sidebar`, `Topbar` và menu tài khoản bao quanh nội dung. `accountType` chọn khu vực. `visibleNav` lọc mục và tab con theo quyền.

`useShellSummary` ghép badge, danh sách “Cần chú ý” và thẻ đang điểm danh từ dữ liệu các màn. Chuông có ở mọi loại tài khoản: phần “Cần chú ý” (lời nhắc đã gửi, đơn từ và hồ sơ chờ duyệt) và phần “Thông báo” gồm thông báo trong app của người dùng, đọc lại mỗi phút. Số trên chuông là tổng số chưa đọc do backend đếm. Mở một thông báo thì đánh dấu đã đọc; “Đánh dấu đã đọc tất cả” chỉ hiện khi còn thông báo chưa đọc. Thu gọn menu lưu trong cookie `uadmin_sidebar`. Menu tài khoản có đổi ngôn ngữ, hồ sơ, Gói và thanh toán (quyền billing:read), đổi mật khẩu, đăng xuất. Khi dùng thử, Xác minh doanh nghiệp nằm ngay sau Tổng quan.

## Nghiệm thu

Từ 901px, nút thu gọn và mở rộng nằm ở cuối cùng của menu trái, dưới thẻ điểm danh. Khi thu gọn, nút chỉ còn biểu tượng và có tooltip. Thu gọn bằng nút hoặc Ctrl+B rồi mở lại. Kiểm tra thẻ điểm danh ngay trên nút khi mở rộng và các mục con của Quản lý Tour, Quản lý nhân sự khi cuộn. Dưới 901px, người dùng mở ngăn kéo từ thanh đầu trang.

[SYS-4.1-05](../requirements/unou-system-features.md#sys-4.1-05), [SYS-4.1-06](../requirements/unou-system-features.md#sys-4.1-06), [SYS-4.1-07](../requirements/unou-system-features.md#sys-4.1-07), [SYS-4.2-01](../requirements/unou-system-features.md#sys-4.2-01)

Tài khoản `admin` → vào `/` → chuyển `/admin` và thấy nhãn Quản trị hệ thống dưới logo khi mở rộng. Sáu mục chính theo prototype, tiếp theo là Tour đang đăng và Cẩm nang du lịch. Luồng OTP quản trị chỉ vào khu vực này. Đối chiếu trang chủ doanh nghiệp bằng tài khoản mẫu `owner`. Đã đăng nhập → chọn đăng xuất → về [đăng nhập](dang-nhap.md) theo locale. Chuyển giữa nhiều tài khoản và nâng cấp tài khoản vẫn chờ đặc tả.

Đã kiểm thử ngày 17/12/2026 với backend giả lập: quản trị viên, chủ doanh nghiệp, hướng dẫn viên và cá nhân nhận đúng menu; hướng dẫn viên mở `/organization/billing` bị chuyển đến trang thiếu quyền; chuông hiện đúng việc của tài khoản.

Đã kiểm thử ngày 27/12/2026 trên Claude in Chrome bằng backend thật, tài khoản quản trị: mở chuông → “Chưa có thông báo nào”.

Đã kiểm thử ngày 29/12/2026 trên Claude in Chrome bằng backend thật, tài khoản cá nhân: `unread-count` trả 0, chuông không có số và không có nút đọc tất cả. Chưa kiểm thử nút “Đánh dấu đã đọc tất cả” trên giao diện vì tài khoản chưa có thông báo.

Kịch bản theo yêu cầu sản phẩm:

- SYS-4.1-05 — Đăng nhập lần lượt bằng ba loại → nhận đúng khu vực và menu.
- SYS-4.1-06 — Thử bốn vai trò doanh nghiệp → chỉ mục và thao tác theo quyền được cấp mới khả dụng.
- SYS-4.1-07 — Mở menu tài khoản → truy cập hồ sơ, chuyển tài khoản, nâng cấp hoặc đăng xuất theo điều kiện áp dụng.
- SYS-4.2-01 — Có hoạt động → mở chuông → thấy nội dung của tài khoản hiện tại.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](../../src/layouts/app/navigation.ts). Backend cần kiểm tra quyền của thao tác nghiệp vụ. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).

Đã đối chiếu mã nguồn. Sale chỉ có Tổng quan. Chủ doanh nghiệp chưa xác minh và chưa dùng thử thấy Tổng quan và Xác minh doanh nghiệp. Các mục khoá không có liên kết. Kiểm tra cả menu di động và đường dẫn trực tiếp.

Đã kiểm thử trên Edge với backend giả lập. Tài khoản owner thấy đủ 16 liên kết, thu gọn bằng nút rồi mở lại bằng Ctrl+B, mở được menu trên màn hình rộng 390 px. Gói và thanh toán hiện trong menu tài khoản. Tài khoản newcompany chọn dùng thử vẫn thấy Xác minh doanh nghiệp sau Tổng quan. Tài khoản admin có nhãn Quản trị hệ thống.

Đã kiểm thử ngày 22/12/2026 trên Claude in Chrome tại `localhost:3001`, tài khoản quản trị: nút nằm cuối menu trái, bấm thu gọn còn 64px và hiện tooltip, tải lại trang vẫn thu gọn, bấm lại hoặc Ctrl+B mở về 248px. Chưa kiểm thử vị trí nút khi có thẻ điểm danh.
