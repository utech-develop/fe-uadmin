# Hợp đồng backend

Ghi lại những điều Swagger không nói và những chỗ backend còn thiếu. Danh sách endpoint app đang dùng nằm trong [bff-rules.ts](../../src/shared/api/bff-rules.ts), kiểu dữ liệu trong [contract.ts](../../src/shared/api/contract.ts).

Nguồn: Swagger của dự án, nhóm `travel-admin` và `organization-admin`, đọc ngày 17/12/2026.

## Giá trị hợp lệ

Swagger khai báo các trường này là chuỗi tự do. Giá trị dưới đây tìm được bằng cách gửi thử lên bộ kiểm tra dữ liệu của backend. **Cần backend xác nhận.**

| Trường                      | Giá trị                                                                |
| --------------------------- | ---------------------------------------------------------------------- |
| Loại sự kiện                | `TOUR`, `EVENT`, `OTHER`                                               |
| Trạng thái việc             | `TODO`, `DOING`, `DONE`                                                |
| Điểm danh                   | `PRESENT`, `LATE`, `ABSENT`, `EXCUSED`                                 |
| Đối tượng nhận, kênh nhắc   | `ALL`, `NOT_CHECKED`; `APP`, `SMS`                                     |
| Giới tính                   | `MALE`, `FEMALE`, `OTHER`                                              |
| Ngày khởi hành              | `OPEN`, `CLOSED`, `CANCELLED`                                          |
| Đặt chỗ (khi đổi)           | `CONFIRMED`, `PAID`, `CANCELLED`, `EXPIRED`                            |
| Cẩm nang                    | `DRAFT`, `PUBLISHED`, `HIDDEN`                                         |
| Dịch vụ trong tour          | `INCLUDED`, `EXCLUDED`                                                 |
| Danh mục cấu hình           | `DEPARTMENT`, `POSITION`, `EVENT_ROLE`                                 |
| Quyền, trạng thái nhân viên | `MANAGER`, `OPERATOR`, `GUIDE`; `ACTIVE`, `ON_LEAVE`, `LOCKED`, `LEFT` |
| Ký hiệu công                | `X`, `H`, `M`, `T`, `P`, `V`                                           |
| Lịch phân công              | `EVENT`, `SHIFT`, `BUSY`                                               |
| Giấy tờ                     | `BUSINESS_REG`, `TRAVEL_LICENSE`, `OWNER_ID`, `OTHER`                  |
| Thanh toán, chu kỳ          | `VIETQR`, `CARD`; `MONTH`, `YEAR`                                      |

Trạng thái do backend tự đặt (hồ sơ, tour, thanh toán, hoá đơn) chưa quan sát được, vì hệ thống chưa có bản ghi nào. App dịch các giá trị dự đoán và hiện nguyên văn giá trị lạ.

## Cần sửa trước khi dùng thật

1. Cần xác nhận từng API nghiệp vụ tự kiểm tra Bearer token và quyền của người gọi.
2. Nhóm [auth-admin](https://api.lienketstudio.io.vn/v3/api-docs/auth-admin) có `POST /auth/admin/otp` (phone), `POST /auth/admin/verify` (phone, code, platform WEB), `GET /auth/admin/me` (Bearer), refresh và logout. Các đường dẫn dùng tiền tố `/api/v1`. OTP có 6 chữ số, hiệu lực theo `expiresInSeconds`. App dùng refreshToken để đăng xuất; khi access token hết hạn người dùng xác thực lại.
3. Ngày 17/12/2026 các danh sách nghiệp vụ trả về rỗng và `companies/{id}` trả 404.

## API còn thiếu

| Thiếu                                                    | App đang làm gì thay                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Tour của công ty, gồm bản nháp và tour chờ duyệt         | Danh sách chỉ có tour đã đăng của công ty                                                            |
| Tour chờ duyệt cho quản trị viên, xem nội dung tour nháp | Quản trị viên nhập mã số tour, chỉ thấy lịch khởi hành để đối chiếu                                  |
| Danh sách đặt chỗ của công ty                            | Tra từng đặt chỗ bằng mã và số điện thoại                                                            |
| Danh sách mọi doanh nghiệp, khoá hoặc mở doanh nghiệp    | Danh sách chờ duyệt, hoặc mở bằng mã số                                                              |
| Sửa, huỷ, xoá sự kiện; lưu nháp; sửa người tham gia      | Không có nút tương ứng                                                                               |
| Sửa, xoá điểm dừng, giai đoạn, việc, thành viên          | Chỉ thêm; việc đổi được trạng thái                                                                   |
| Xoá danh mục cấu hình, giấy tờ                           | Không có nút tương ứng                                                                               |
| Tải tệp, tải ảnh                                         | Dán liên kết `https`                                                                                 |
| Luồng thông báo của người dùng                           | Chuông ghép từ lời nhắc đã gửi của 5 sự kiện gần nhất, đơn chờ duyệt và hồ sơ doanh nghiệp chờ duyệt |
| Gửi vé cho khách                                         | Chỉ ghi nhận đã gửi; người dùng tự gửi mã vé                                                         |
| Đơn giá SMS                                              | Giá hiện sau khi tạo đơn                                                                             |

## Cần làm rõ

- `Employee` không trả `userId`, trong khi thêm thành viên vào sự kiện cần `userId`.
- `assigneeId` của việc là id nhân viên hay id người dùng. App đang gửi id nhân viên.
- `TourDetail` không trả `description` và `categoryId`; cẩm nang không trả `status`. Form sửa không điền sẵn được các ô này.
- `checkoutUrl` của đơn VietQR là nội dung QR hay trang thanh toán. App vẽ QR của liên kết và có nút mở.
- Nộp thêm giấy tờ có đưa hồ sơ bị từ chối về chờ duyệt không. Backend giả lập đang giả định là có.
- Sửa tour đã đăng có phải duyệt lại không.
- Lệnh đổi trạng thái ngày khởi hành, đặt chỗ có báo cho khách không.
