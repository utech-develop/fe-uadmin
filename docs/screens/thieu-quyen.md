# Thiếu quyền

Khi thiếu quyền mở trang, nhận hướng dẫn về trang đầu phù hợp.

| Route hoặc phạm vi | Người dùng và quyền | Hiện trạng      |
| ------------------ | ------------------- | --------------- |
| `/forbidden`       | Đã đăng nhập        | Đã có giao diện |

## Luồng sử dụng

Proxy so đường dẫn với `ROUTE_RULES`. Trang yêu cầu phiên. Nếu chưa đăng nhập, proxy đưa khách tới [đăng nhập](dang-nhap.md).

`StatusPage` hiển thị mã 403, giải thích và nút về trang đầu. Nguồn là `getCurrentUser()` và `homePath(user)`. Đây là trang đích của redirect, số 403 trên giao diện không xác nhận mã HTTP của response.

## Nghiệm thu

[SYS-4.1-06](../requirements/unou-system-features.md#sys-4.1-06)

Tài khoản `personal` đang đăng nhập → mở `/admin/settings` → được chuyển đến `/forbidden`. Chọn về trang đầu → tới `/`.

Kịch bản theo yêu cầu sản phẩm, chưa kiểm thử:

- SYS-4.1-06 — Thử bốn vai trò doanh nghiệp → chỉ mục và thao tác theo quyền được cấp mới khả dụng.

## Căn cứ và phần cần chốt

Đã đối chiếu mã nguồn. [Mã nguồn](<../../src/app/[locale]/(app)/forbidden/page.tsx>). Quyền do tài khoản mẫu cung cấp. [Đánh giá prototype](../danh-gia-prototype.md) · [Độ phủ FE](../requirements/fe-coverage.md).
