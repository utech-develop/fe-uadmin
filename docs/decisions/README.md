# Quyết định kiến trúc (ADR)

Mỗi file ghi một quyết định: vì sao chọn, đổi lại thì mất gì, khi nào nên xem lại. Đọc file liên quan trước khi đề xuất "sửa" những chỗ trông như sai.

| #                                           | Quyết định                                                            | Trạng thái             |
| ------------------------------------------- | --------------------------------------------------------------------- | ---------------------- |
| [0001](0001-next-auth-v4.md)                | Dùng next-auth v4 thay vì Auth.js v5, cookie có tiền tố riêng         | Đã chấp nhận           |
| [0002](0002-nonce-csp-dynamic-rendering.md) | CSP dùng nonce, render động, chưa bật Cache Components                | Đã chấp nhận           |
| [0003](0003-proxy-next-intl-headers.md)     | `proxy.ts` gọi next-intl với request gốc rồi chèn header              | Đã chấp nhận           |
| [0004](0004-eslint9-typescript6.md)         | Giữ ESLint 9 và TypeScript 6                                          | Đã chấp nhận           |
| [0005](0005-feature-boundaries.md)          | Chia theo feature, lint chặn import chéo                              | Đã chấp nhận           |
| [0006](0006-locale-routing.md)              | Tiếng Việt không tiền tố URL, tiếng Anh `/en`                         | Đã chấp nhận           |
| [0007](0007-mock-data.md)                   | Dùng dữ liệu mẫu trực tiếp, production từ chối tài khoản mẫu          | Thay một phần bởi 0009 |
| [0008](0008-one-app-two-areas.md)           | Một app cho hai khu vực, một bảng quyền                               | Đã chấp nhận           |
| [0009](0009-backend-through-bff.md)         | Gọi backend thật qua BFF, server điền định danh                       | Đã chấp nhận           |
| [0010](0010-admin-auth.md)                  | Xác thực quản trị qua backend                                         | Thay bởi 0018          |
| [0011](0011-admin-otp.md)                   | Xác minh quản trị bằng OTP qua SMS                                    | Thay một phần bởi 0015 |
| [0012](0012-development-otp.md)             | Hiện mã thử nghiệm do backend cấp ở dev và staging                    | Đã chấp nhận           |
| [0013](0013-du-lieu-mau-khu-quan-tri.md)    | Dữ liệu mẫu cho khu quản trị ở dev và staging khi backend chưa có API | Thay bởi 0018          |
| [0014](0014-ba-loai-tai-khoan.md)           | Đăng nhập và đăng ký theo loại tài khoản của backend                  | Đã chấp nhận           |
| [0015](0015-gia-han-phien.md)               | Tự gia hạn phiên bằng refresh token                                   | Đã chấp nhận           |
| [0016](0016-phat-hanh-tour-khong-duyet.md)  | Doanh nghiệp tự phát hành tour, không qua duyệt                       | Đã chấp nhận           |
| [0017](0017-company-id-auth-fallback.md)    | Dùng companyId từ kết quả xác minh khi /me bỏ sót                     | Đã chấp nhận           |
| [0018](0018-no-frontend-mock-data.md)       | FE chỉ dùng dữ liệu backend thật                                      | Đã chấp nhận           |

Quan hệ thay thế: 0009 thay phần dữ liệu của 0007. 0018 thay các nhánh mock còn lại của 0010 và 0013. Các ADR cũ được giữ làm lịch sử; trạng thái hiện tại nằm trong mã nguồn và ADR 0018.

Các quyết định 0002 đến 0004 kế thừa từ fe-ucms, kiểm chứng lại khi dựng app này.

## Thêm quyết định mới

Sao chép mẫu dưới đây thành `NNNN-ten-ngan.md` (số tiếp theo), thêm một dòng vào bảng. Không sửa nội dung ADR cũ khi đổi ý: viết ADR mới và đổi trạng thái ADR cũ thành "Thay bởi NNNN".

```markdown
# NNNN. Tiêu đề

- Trạng thái: Đề xuất | Đã chấp nhận | Thay bởi NNNN
- Ngày: YYYY-MM-DD

## Bối cảnh

Vấn đề gì, ràng buộc gì.

## Quyết định

Chọn gì.

## Hệ quả

Được gì, mất gì, code nào phụ thuộc vào quyết định này.

## Khi nào xem lại

Điều kiện cụ thể khiến nên quyết định lại.
```
