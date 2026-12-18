# Đối chiếu prototype Ovenote với fe-uadmin

> Bảng dưới ghi hiện trạng ngày 15/12/2026, trước khi dựng màn. Ngày 17/12/2026 nhóm du lịch, sự kiện và doanh nghiệp đã được dựng và nối API; hiện trạng mới xem [mục lục màn](screens/README.md). Phần đăng nhập, tài khoản và quản trị hệ thống còn lại vẫn đúng.

Ngày 15/12/2026. Nguồn thiết kế là [artifact Ovenote](https://claude.ai/artifact/CiBnGQ2bzqmonnS8MMBiFj). Đã xem trực tiếp màn điểm danh tại điểm dừng và khung sự kiện trên Edge. Repo chưa ghi phiên bản hay bản xuất. Với các màn khác, mô tả thiết kế lấy từ [bảng ánh xạ được lưu trong repo](screens/README.md). Cần xác nhận bản thiết kế hiện hành để kiểm tra bố cục, nội dung và tương tác chi tiết.

## Điểm danh tại điểm dừng đã xem trực tiếp

Trong artifact, khung sự kiện có nút QR điểm danh, gửi thông báo và các tab tổng quan, giai đoạn, lịch trình, người tham gia, thông báo. Tại một điểm dừng, người điều hành thấy bốn bộ lọc (tất cả, chưa có mặt, đã có mặt, vắng có phép), ô tìm người và bảng có nhóm, ghi chú, trạng thái, thao tác. Hàng đã điểm danh phân biệt tự quét QR với đánh dấu thủ công và có nút bỏ điểm danh. Ứng dụng hiện có trang chờ ở `/check-in`, chưa có route chi tiết theo điểm dừng. Chưa thử các thao tác ghi trong artifact. [Đặc tả điểm danh tại điểm](screens/diem-danh-tai-diem.md).

## Phát hiện đã đối chiếu mã nguồn

| Màn/luồng                    | Theo prototype                                          | Hiện trạng ứng dụng                                                    | Khác biệt                                 | Ảnh hưởng đến người dùng                                              | Bằng chứng                                  | Điểm cần chốt                       |
| ---------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------- | ----------------------------------- |
| Đăng nhập                    | Điện thoại và OTP                                       | Credentials dùng tên và mật khẩu mẫu                                   | Chưa có bước nhận mã                      | Người dùng chưa thể đăng nhập theo số điện thoại                      | [Đăng nhập](screens/dang-nhap.md)           | Phương thức chính thức, dịch vụ SMS |
| Khôi phục và đổi mật khẩu    | Repo ghi nhận là luồng bổ sung                          | Có form, kiểm tra dữ liệu và trạng thái kết quả                        | Action chạy với bộ nhớ server             | Người dùng có thể thấy thông báo gửi thành công dù chưa có email thật | [Quên mật khẩu](screens/quen-mat-khau.md)   | Dịch vụ gửi và thời hạn liên kết    |
| Sự kiện, điểm danh, thống kê | Danh sách, tạo nhiều bước, lịch trình và QR             | Trang chờ cho mục menu, các trang theo mã sự kiện chưa có route        | Chưa truy vấn hoặc ghi bản ghi sự kiện    | Chưa tạo sự kiện hay chốt số người có mặt                             | [Điểm danh](screens/diem-danh.md)           | API, camera và cách xử lý ghi lặp   |
| Nhân sự và tổ chức           | Hồ sơ, công, lịch, giấy tờ và hạn mức                   | Khung nhân sự có tab theo quyền, các tab và trang tổ chức là trang chờ | Chưa có bảng công và dữ liệu hồ sơ        | Chưa duyệt đơn hoặc xác minh doanh nghiệp                             | [Chấm công](screens/cham-cong.md)           | Quy trình duyệt và nguồn giờ công   |
| Quản trị hệ thống            | Tổng quan, duyệt tổ chức, tài khoản, sự kiện và nhật ký | Sáu trang chờ, hai trang chi tiết chưa khai báo                        | Có chặn truy cập, thiếu thao tác quản trị | Quản trị viên chưa thể duyệt hoặc khóa tổ chức                        | [Tổ chức](screens/to-chuc.md)               | Trạng thái và quyền theo thao tác   |
| Khung tài khoản              | Đổi tài khoản, nâng cấp và thẻ hạn mức cá nhân          | Menu có hồ sơ, ngôn ngữ, đổi mật khẩu và đăng xuất                     | Thiếu ba chức năng thiết kế ghi nhận      | Người dùng chưa thể chuyển tổ chức trong một phiên                    | [Khung ứng dụng](screens/khung-ung-dung.md) | Chính sách đổi tài khoản và gói     |

## Đề xuất cho lần duyệt thiết kế

Ghi phiên bản artifact hoặc ngày chốt vào mục lục. Duyệt chung luồng từ danh sách tới chi tiết và điểm danh tại điểm dừng để thống nhất các trường hợp không có dữ liệu, thiếu quyền và chưa đến giờ. Các component dự kiến cho từng màn nằm trong mục lục. Chưa kiểm tra trực quan độ khớp của từng màn với artifact.
