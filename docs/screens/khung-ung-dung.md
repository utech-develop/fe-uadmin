# Điều hướng và phiên

Chỉ thấy mục menu phù hợp và có thể đăng xuất về màn đăng nhập.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng      |
| ------------------ | ------------------- | --------------- |
| Theo trang đang mở | Đã đăng nhập        | Đã có giao diện |

## Luồng sử dụng

Mọi trang trong `(app)` dùng `AppLayout`. `Sidebar`, `Topbar` và menu tài khoản bao quanh nội dung. `accountType` chọn khu vực. `visibleNav` lọc mục và tab con theo quyền.

`useShellSummary` ghép badge, danh sách “Cần chú ý” và thẻ đang điểm danh từ dữ liệu các màn. Chuông hiện lời nhắc đã gửi, đơn từ và hồ sơ chờ duyệt, hoặc lời báo trống. Thu gọn menu lưu trong cookie `uadmin_sidebar`. Menu tài khoản có đổi ngôn ngữ, hồ sơ, đổi mật khẩu, đăng xuất.

## Nghiệm thu

[SYS-4.1-05](../requirements/unou-system-features.md#sys-4.1-05), [SYS-4.1-06](../requirements/unou-system-features.md#sys-4.1-06), [SYS-4.1-07](../requirements/unou-system-features.md#sys-4.1-07), [SYS-4.2-01](../requirements/unou-system-features.md#sys-4.2-01)

Tài khoản `admin` → vào `/` → chuyển `/admin` và thấy menu hệ thống. Đã đăng nhập → chọn đăng xuất → về [đăng nhập](dang-nhap.md) theo locale. Chuyển giữa nhiều tài khoản và nâng cấp tài khoản vẫn chờ đặc tả.

Đã kiểm thử ngày 17/12/2026 với backend giả lập: quản trị viên, chủ doanh nghiệp, hướng dẫn viên và cá nhân nhận đúng menu; hướng dẫn viên mở `/organization/billing` bị chuyển đến trang thiếu quyền; chuông hiện đúng việc của tài khoản.

Kịch bản theo yêu cầu sản phẩm:

- SYS-4.1-05 — Đăng nhập lần lượt bằng ba loại → nhận đúng khu vực và menu.
- SYS-4.1-06 — Thử bốn vai trò doanh nghiệp → chỉ mục và thao tác theo quyền được cấp mới khả dụng.
- SYS-4.1-07 — Mở menu tài khoản → truy cập hồ sơ, chuyển tài khoản, nâng cấp hoặc đăng xuất theo điều kiện áp dụng.
- SYS-4.2-01 — Có hoạt động → mở chuông → thấy nội dung của tài khoản hiện tại.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](../../src/layouts/app/navigation.ts). Backend cần kiểm tra quyền của thao tác nghiệp vụ. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
