# Unou – Danh sách tính năng hệ thống

Nguồn nghiệp vụ ngày 14/12/2026 · @HaiDang. Bản Word gốc và bản Markdown có mã được lấy từ `fe-ucms/docs/requirements`. Repo này dùng tên Ovenote cho ứng dụng quản trị. Cần xác nhận tên phát hành chính thức. Bản Word có mã được xuất từ chính danh mục này.

Tra cứu theo mã trong [bảng độ phủ FE](fe-coverage.md). [Tải bản DOCX gốc](unou-system-features-goc.docx).

Mã gồm tiền tố nhóm (TRV, GAM, ORG, SYS), số mục và số thứ tự dòng khi nhập lần đầu. MOB-01 chỉ đoạn mô tả màn đầu mobile. LINK-01 đến LINK-07 chỉ các dòng trong bảng liên kết. Khi bổ sung, cấp số mới kế tiếp trong mục hoặc loại tương ứng. Giữ mã cũ khi di chuyển dòng và không dùng lại mã đã cấp.

Unou có 4 nhóm tính năng, chia thành 15 mục. Mỗi nhóm dùng một tiền tố riêng cho tên bảng trong cơ sở dữ liệu. Danh sách áp dụng cho cả cổng du lịch (web, mobile) và app quản lý.

## Tổng quan

| Nhóm                  | Mục                                                                                         | Tiền tố bảng |
| --------------------- | ------------------------------------------------------------------------------------------- | ------------ |
| 1. Du lịch và sự kiện | Tin tức, cẩm nang; Quản lý tour; Booking tour; Quản lý sự kiện; Điểm danh                   | trv_         |
| 2. Khám phá           | Bản đồ và check-in; Quản lý nhân vật; Xếp hạng khám phá                                     | gam_         |
| 3. Doanh nghiệp       | Hồ sơ doanh nghiệp; Nhân sự, chấm công; Lịch làm việc, phân công; Gói dịch vụ và thanh toán | org_         |
| 4. Hệ thống           | Đăng nhập, tài khoản, phân quyền; Thông báo; Quản trị hệ thống                              | sys_         |

## 1. Du lịch và sự kiện

Mọi thứ quanh một chuyến đi: nội dung giới thiệu, tour, giữ chỗ, điều hành đoàn và điểm danh. Bảng dữ liệu dùng tiền tố trv_.

### 1.1 Quản lý tin tức, cẩm nang

- <a id="trv-1.1-01"></a>`TRV-1.1-01` Trang chủ: ô tìm tour, điểm đến nổi bật, tour sắp khởi hành
- <a id="trv-1.1-02"></a>`TRV-1.1-02` Điểm đến: giới thiệu từng nơi và danh sách tour đến đó
- <a id="trv-1.1-03"></a>`TRV-1.1-03` Cẩm nang du lịch: soạn bài, hiển thị theo chủ đề, gợi ý tour cuối bài
- <a id="trv-1.1-04"></a>`TRV-1.1-04` Trang đơn vị lữ hành: chỉ công ty đã xác minh, có hotline và tour của họ

### 1.2 Quản lý tour du lịch

- <a id="trv-1.2-01"></a>`TRV-1.2-01` Đăng tour: thông tin, lịch trình theo ngày và giờ, bao gồm / không bao gồm, chính sách huỷ, ảnh
- <a id="trv-1.2-02"></a>`TRV-1.2-02` Lịch khởi hành: ngày đi, giá người lớn và trẻ em, số chỗ
- <a id="trv-1.2-03"></a>`TRV-1.2-03` Duyệt tour trước khi lên cổng
- <a id="trv-1.2-04"></a>`TRV-1.2-04` Lọc và sắp xếp: điểm đến, thời gian, giá, tháng đi
- <a id="trv-1.2-05"></a>`TRV-1.2-05` Tìm theo từ khoá: tên tour, điểm đến, công ty; gõ không dấu vẫn ra
- <a id="trv-1.2-06"></a>`TRV-1.2-06` Chi tiết tour và trạng thái trống khi không có tour khớp

### 1.3 Booking tour du lịch

- <a id="trv-1.3-01"></a>`TRV-1.3-01` Chọn ngày và số khách, tự tính tạm tính
- <a id="trv-1.3-02"></a>`TRV-1.3-02` Chặn đặt quá chỗ
- <a id="trv-1.3-03"></a>`TRV-1.3-03` Gửi yêu cầu giữ chỗ: họ tên, số điện thoại, email, ghi chú; chưa thu tiền
- <a id="trv-1.3-04"></a>`TRV-1.3-04` Công ty xác nhận giữ chỗ
- <a id="trv-1.3-05"></a>`TRV-1.3-05` Vé xác nhận có mã UNU-… và tiến trình 4 bước
- <a id="trv-1.3-06"></a>`TRV-1.3-06` Tra cứu đặt chỗ bằng mã và số điện thoại
- <a id="trv-1.3-07"></a>`TRV-1.3-07` Chuyến đi của tôi

### 1.4 Quản lý sự kiện

- <a id="trv-1.4-01"></a>`TRV-1.4-01` Tổng quan: sự kiện đang diễn ra, sắp khởi hành, việc cần xử lý
- <a id="trv-1.4-02"></a>`TRV-1.4-02` Tạo sự kiện 4 bước: thông tin chung, lịch trình các điểm dừng, thành viên, liên hệ; lưu nháp
- <a id="trv-1.4-03"></a>`TRV-1.4-03` Giai đoạn và phân công: giao hạng mục cho nhân viên, theo dõi trễ hạn
- <a id="trv-1.4-04"></a>`TRV-1.4-04` Người tham gia và vé QR: thêm tay hoặc nhập Excel, lọc người thiếu thông tin, phát vé
- <a id="trv-1.4-05"></a>`TRV-1.4-05` Thống kê: tỉ lệ có mặt, điểm dừng hay trễ, khối lượng việc

### 1.5 Điểm danh

- <a id="trv-1.5-01"></a>`TRV-1.5-01` Quét QR hoặc điểm danh tay ở từng điểm dừng
- <a id="trv-1.5-02"></a>`TRV-1.5-02` Xem ngay ai chưa tới, kèm số điện thoại
- <a id="trv-1.5-03"></a>`TRV-1.5-03` Theo dõi trực tiếp điểm dừng đang diễn ra
- <a id="trv-1.5-04"></a>`TRV-1.5-04` Nhắc tự động trước giờ tập trung, nhắc riêng người chưa điểm danh

## 2. Khám phá

Phần chơi giữ chân người dùng: đi đến đâu mở khoá đến đó trên bản đồ Việt Nam. Bảng dữ liệu dùng tiền tố gam_.

### 2.1 Bản đồ và check-in

- <a id="gam-2.1-01"></a>`GAM-2.1-01` Bản đồ Việt Nam có 18 địa điểm chia 3 miền, có Hoàng Sa, Trường Sa
- <a id="gam-2.1-02"></a>`GAM-2.1-02` Check-in bằng GPS, mở khoá trong bán kính 5 km; xa hơn thì báo khoảng cách tới điểm gần nhất
- <a id="gam-2.1-03"></a>`GAM-2.1-03` Lớp phủ tan ra quanh địa điểm đã mở, ghim ghi ngày mở khoá
- <a id="gam-2.1-04"></a>`GAM-2.1-04` Thẻ địa điểm: trạng thái, ngày mở, nút xem tour đến đó
- <a id="gam-2.1-05"></a>`GAM-2.1-05` Tiến độ theo miền và huy hiệu "Trọn miền"
- <a id="gam-2.1-06"></a>`GAM-2.1-06` Gợi ý mở khoá tiếp theo: địa điểm chưa mở kèm tour để đi tới đó

### 2.2 Quản lý nhân vật

- <a id="gam-2.2-01"></a>`GAM-2.2-01` Tạo nhân vật: màu da, kiểu và màu tóc, trang phục (có áo dài), mũ nón (có nón lá), đồ mang theo, tên; nút ngẫu nhiên
- <a id="gam-2.2-02"></a>`GAM-2.2-02` Nhân vật dựng sẵn, chọn một chạm khi mở app lần đầu
- <a id="gam-2.2-03"></a>`GAM-2.2-03` Nhân vật mặc định mang tên người dùng khi đăng nhập lần đầu
- <a id="gam-2.2-04"></a>`GAM-2.2-04` Nhân vật đứng trên bản đồ ở nơi check-in mới nhất

### 2.3 Xếp hạng khám phá

- <a id="gam-2.3-01"></a>`GAM-2.3-01` Xếp hạng theo số địa điểm đã mở; bằng điểm thì ai mở trước đứng trên
- <a id="gam-2.3-02"></a>`GAM-2.3-02` Lọc theo thời gian: mọi lúc, tháng này, 7 ngày qua
- <a id="gam-2.3-03"></a>`GAM-2.3-03` Bục top 3, bảng top 10, dòng của bạn luôn hiện
- <a id="gam-2.3-04"></a>`GAM-2.3-04` Bảng xếp hạng thu nhỏ trên màn đầu mobile

<a id="mob-01"></a>`MOB-01` Màn đầu "Mở khoá Việt Nam" trên mobile ghép từ cả 3 mục: nhân vật, số địa điểm đã mở, bản đồ thu nhỏ, nút check-in và bảng xếp hạng thu nhỏ.

## 3. Doanh nghiệp

Thông tin, người và tiền của một công ty du lịch. Bảng dữ liệu dùng tiền tố org_.

### 3.1 Quản lý hồ sơ doanh nghiệp

- <a id="org-3.1-01"></a>`ORG-3.1-01` Thông tin chung, logo, hotline
- <a id="org-3.1-02"></a>`ORG-3.1-02` Giấy tờ xác minh, quản trị Unou duyệt
- <a id="org-3.1-03"></a>`ORG-3.1-03` Cấu hình: phòng ban, chức danh, vai trò trong sự kiện
- <a id="org-3.1-04"></a>`ORG-3.1-04` Hồ sơ này cũng dùng cho trang đơn vị lữ hành trên cổng

### 3.2 Quản lý nhân sự, chấm công

- <a id="org-3.2-01"></a>`ORG-3.2-01` Danh sách nhân viên: mời, nhập Excel, đổi quyền, tạm nghỉ, khoá
- <a id="org-3.2-02"></a>`ORG-3.2-02` Trang chi tiết nhân viên: việc được giao, công tháng
- <a id="org-3.2-03"></a>`ORG-3.2-03` Chấm công hôm nay
- <a id="org-3.2-04"></a>`ORG-3.2-04` Bảng công tháng (X/H/M/T/P/V)
- <a id="org-3.2-05"></a>`ORG-3.2-05` Đơn từ và quy định chấm công
- <a id="org-3.2-06"></a>`ORG-3.2-06` Ngày đi tour tự tính công từ giờ điểm danh

### 3.3 Quản lý lịch làm việc, phân công

- <a id="org-3.3-01"></a>`ORG-3.3-01` Lịch phân công: ai bận ngày nào, ở sự kiện nào
- <a id="org-3.3-02"></a>`ORG-3.3-02` Cảnh báo trùng lịch khi giao việc

### 3.4 Gói dịch vụ và thanh toán

- <a id="org-3.4-01"></a>`ORG-3.4-01` Hạn mức theo gói, đổi gói
- <a id="org-3.4-02"></a>`ORG-3.4-02` Mua thêm SMS
- <a id="org-3.4-03"></a>`ORG-3.4-03` Thanh toán chuyển khoản VietQR hoặc thẻ
- <a id="org-3.4-04"></a>`ORG-3.4-04` Lịch sử thanh toán, hoá đơn VAT

## 4. Hệ thống

Phần nền mọi nhóm khác dùng chung: ai đang dùng, được làm gì, nhận tin gì. Bảng dữ liệu dùng tiền tố sys_.

### 4.1 Đăng nhập, quản lý tài khoản, phân quyền

- <a id="sys-4.1-01"></a>`SYS-4.1-01` Đăng nhập bằng số điện thoại và mã OTP qua SMS
- <a id="sys-4.1-02"></a>`SYS-4.1-02` Đăng nhập Google, Facebook, Zalo; bổ sung số điện thoại khi cần
- <a id="sys-4.1-03"></a>`SYS-4.1-03` Đăng ký tài khoản cá nhân hoặc doanh nghiệp
- <a id="sys-4.1-04"></a>`SYS-4.1-04` Gộp tài khoản khi một người đăng nhập bằng nhiều cách
- <a id="sys-4.1-05"></a>`SYS-4.1-05` 3 loại tài khoản: quản trị hệ thống, doanh nghiệp, cá nhân
- <a id="sys-4.1-06"></a>`SYS-4.1-06` 4 quyền trong doanh nghiệp: chủ tài khoản, quản lý, điều hành, hướng dẫn viên
- <a id="sys-4.1-07"></a>`SYS-4.1-07` Menu tài khoản: hồ sơ cá nhân, chuyển giữa nhiều tài khoản, nâng cá nhân lên doanh nghiệp, đăng xuất
- <a id="sys-4.1-08"></a>`SYS-4.1-08` Tự điền thông tin vào form

### 4.2 Thông báo

- <a id="sys-4.2-01"></a>`SYS-4.2-01` Chuông thông báo trong app
- <a id="sys-4.2-02"></a>`SYS-4.2-02` Thông báo đẩy trên mobile
- <a id="sys-4.2-03"></a>`SYS-4.2-03` Gửi SMS qua hàng đợi, trừ hạn mức SMS của doanh nghiệp

### 4.3 Quản trị hệ thống

- <a id="sys-4.3-01"></a>`SYS-4.3-01` Tổng quan hệ thống
- <a id="sys-4.3-02"></a>`SYS-4.3-02` Duyệt hồ sơ doanh nghiệp, khoá hoặc mở doanh nghiệp
- <a id="sys-4.3-03"></a>`SYS-4.3-03` Quản lý tài khoản, xem sự kiện toàn hệ thống
- <a id="sys-4.3-04"></a>`SYS-4.3-04` Nhật ký thao tác, tìm kiếm, lưu tệp
- <a id="sys-4.3-05"></a>`SYS-4.3-05` Cài đặt: hạn mức mặc định, nhà cung cấp SMS, brandname

## Liên kết giữa các nhóm

Các nhóm dùng dữ liệu của nhau ở 7 chỗ, cần chốt API giữa hai bên trước khi làm.

| Mã                            | Mục                    | Dùng dữ liệu của       | Để làm gì                                                    |
| ----------------------------- | ---------------------- | ---------------------- | ------------------------------------------------------------ |
| <a id="link-01"></a>`LINK-01` | 1.2 Quản lý tour       | 3.1 Hồ sơ doanh nghiệp | Chỉ công ty đã xác minh mới đăng được tour                   |
| <a id="link-02"></a>`LINK-02` | 1.4 Quản lý sự kiện    | 3.2 Nhân sự            | Phân công hạng mục cho nhân viên                             |
| <a id="link-03"></a>`LINK-03` | 1.5 Điểm danh          | 4.2 Thông báo          | Gửi SMS, nhắc tự động                                        |
| <a id="link-04"></a>`LINK-04` | 2.1 Bản đồ và check-in | 1.2 Quản lý tour       | Gợi ý tour đến địa điểm chưa mở                              |
| <a id="link-05"></a>`LINK-05` | 2.1 Bản đồ và check-in | 1.5 Điểm danh          | Đề xuất: khách được điểm danh trong tour tự mở khoá địa điểm |
| <a id="link-06"></a>`LINK-06` | 3.2 Chấm công          | 1.5 Điểm danh          | Ngày đi tour tự tính công từ giờ điểm danh                   |
| <a id="link-07"></a>`LINK-07` | 3.1 Hồ sơ doanh nghiệp | 4.3 Quản trị hệ thống  | Duyệt giấy tờ xác minh                                       |

## Yêu cầu bổ sung của ứng dụng quản trị

Suy ra từ mã nguồn, cần xác nhận nghiệp vụ. Các mã bắt đầu bằng FE là mã nội bộ của fe-uadmin, bổ sung cho hành vi chưa có mã riêng trong nguồn Unou. Duy trì mã khi đổi route. Đặc tả màn và bằng chứng nằm trong bảng độ phủ.

- <a id="fe-auth-001"></a>`FE-AUTH-001` Mở phiên bằng tên đăng nhập và mật khẩu, trở lại trang được phép.
- <a id="fe-auth-002"></a>`FE-AUTH-002` Gửi email hợp lệ và nhận cùng thông báo cho địa chỉ có hoặc chưa có tài khoản.
- <a id="fe-auth-003"></a>`FE-AUTH-003` Đặt mật khẩu mới bằng liên kết hợp lệ, sau đó về đăng nhập.
- <a id="fe-auth-004"></a>`FE-AUTH-004` Xác thực mật khẩu hiện tại trước khi lưu mật khẩu mới.
- <a id="fe-nav-002"></a>`FE-NAV-002` Khi địa chỉ chưa có trang, thấy thông báo 404 và đường về trang đầu.
- <a id="fe-nav-003"></a>`FE-NAV-003` Khi render lỗi, có thể yêu cầu thử lại.
- <a id="fe-nav-004"></a>`FE-NAV-004` Xem và thử component với dữ liệu minh họa.
- <a id="fe-evt-013"></a>`FE-EVT-013` Nhập từ khóa để tìm sự kiện, mã tour hoặc người tham gia.

## Trách nhiệm và tiêu chí rà soát

Nguồn của các mã TRV, GAM, MOB, ORG, SYS và LINK là danh mục Unou ngày 14/12/2026. Các mã FE lấy từ màn tương ứng trong fe-uadmin. Phân công dưới đây phục vụ đối chiếu, cần chủ sản phẩm xác nhận. Với một mã có nhiều hành vi, chỉ nghiệm thu khi đáp ứng đủ các vế của dòng gốc. Mã LINK-05 vẫn là đề xuất.

### TRV

| Mã         | Tác nhân                          | Phạm vi phụ trách     | Kết quả cần quan sát                                                                                             |
| ---------- | --------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| TRV-1.1-01 | Khách du lịch                     | Cổng khách và backend | Khách mở trang chủ → thấy ô tìm, điểm đến nổi bật và các chuyến sắp đi.                                          |
| TRV-1.1-02 | Khách du lịch                     | Cổng khách và backend | Chọn điểm đến → thấy mô tả và các tour đi tới đúng nơi.                                                          |
| TRV-1.1-03 | Đơn vị lữ hành hoặc quản trị viên | Quản lý và backend    | Xuất bản bài theo chủ đề → bài xuất hiện đúng nhóm và có tour gợi ý cuối bài.                                    |
| TRV-1.1-04 | Khách du lịch                     | Cổng khách và backend | Mở hồ sơ công ty đã xác minh → thấy hotline và tour của đơn vị đó.                                               |
| TRV-1.2-01 | Đơn vị lữ hành hoặc quản trị viên | Quản lý và backend    | Đăng tour có lịch nhiều ngày → xem lại đủ giờ, ảnh, chính sách hủy và các khoản bao gồm.                         |
| TRV-1.2-02 | Đơn vị lữ hành hoặc quản trị viên | Quản lý và backend    | Chọn lịch khởi hành → thấy đúng ngày, số chỗ và hai mức giá theo tuổi.                                           |
| TRV-1.2-03 | Đơn vị lữ hành hoặc quản trị viên | Quản lý và backend    | Tour chưa duyệt → kiểm tra cổng công khai → tour chỉ xuất hiện sau khi được duyệt.                               |
| TRV-1.2-04 | Khách du lịch                     | Cổng khách và backend | Áp dụng bộ lọc điểm đến, thời gian, giá, tháng → kết quả thỏa điều kiện và thứ tự đã chọn.                       |
| TRV-1.2-05 | Khách du lịch                     | Cổng khách và backend | Gõ tên tour hoặc công ty không dấu → tìm được kết quả khớp.                                                      |
| TRV-1.2-06 | Khách du lịch                     | Cổng khách và backend | Mở một tour → xem chi tiết. Lọc không có kết quả → thấy trạng thái trống.                                        |
| TRV-1.3-01 | Khách du lịch                     | Cổng khách và backend | Thay ngày và số người lớn, trẻ em → tạm tính thay đổi theo lịch và số lượng.                                     |
| TRV-1.3-02 | Khách du lịch                     | Cổng khách và backend | Số khách vượt chỗ còn lại → gửi yêu cầu → bị chặn.                                                               |
| TRV-1.3-03 | Khách du lịch                     | Cổng khách và backend | Nhập thông tin liên hệ và ghi chú → gửi giữ chỗ → tạo yêu cầu, chưa thu tiền.                                    |
| TRV-1.3-04 | Đơn vị lữ hành hoặc quản trị viên | Quản lý và backend    | Công ty mở yêu cầu giữ chỗ → xác nhận → trạng thái của đặt chỗ phản ánh xác nhận.                                |
| TRV-1.3-05 | Khách du lịch                     | Cổng khách và backend | Mở vé xác nhận → thấy mã UNU-… và tiến trình bốn bước.                                                           |
| TRV-1.3-06 | Khách du lịch                     | Cổng khách và backend | Nhập đúng mã và số điện thoại → thấy đặt chỗ tương ứng.                                                          |
| TRV-1.3-07 | Khách du lịch                     | Cổng khách và backend | Mở chuyến đi của tôi → thấy các chuyến thuộc tài khoản đang dùng.                                                |
| TRV-1.4-01 | Người điều hành                   | Quản trị và backend   | Có sự kiện đang chạy và sắp đi → mở tổng quan → phân biệt được hai nhóm và các việc chờ xử lý.                   |
| TRV-1.4-02 | Người điều hành                   | Quản trị và backend   | Nhập thông tin chung, điểm dừng, thành viên và liên hệ → lưu nháp → mở lại đúng dữ liệu.                         |
| TRV-1.4-03 | Người điều hành                   | Quản trị và backend   | Giao một hạng mục cho nhân viên → xem lại giai đoạn → nhận biết người phụ trách và mục trễ hạn.                  |
| TRV-1.4-04 | Người điều hành                   | Quản trị và backend   | Thêm tay hoặc nhập Excel → lọc người thiếu thông tin → có thể phát vé QR theo người tham gia.                    |
| TRV-1.4-05 | Người điều hành                   | Quản trị và backend   | Chọn tập sự kiện có dữ liệu điểm danh → xem thống kê → đối chiếu tỉ lệ có mặt, điểm dừng trễ và khối lượng việc. |
| TRV-1.5-01 | Người điều hành                   | Quản trị và backend   | Quét QR hoặc chọn điểm danh tay → bản ghi có mặt gắn đúng người và điểm dừng.                                    |
| TRV-1.5-02 | Người điều hành                   | Quản trị và backend   | Sau khi điểm danh một phần đoàn → xem người chưa tới → còn đúng người và liên hệ theo quyền.                     |
| TRV-1.5-03 | Người điều hành                   | Quản trị và backend   | Đổi trạng thái điểm dừng đang diễn ra → giao diện theo dõi phản ánh thay đổi.                                    |
| TRV-1.5-04 | Người điều hành                   | Quản trị và backend   | Đến giờ cần nhắc → gửi nhắc trước giờ hoặc nhắc riêng → đúng nhóm người nhận.                                    |

### GAM

| Mã         | Tác nhân      | Phạm vi phụ trách         | Kết quả cần quan sát                                                                         |
| ---------- | ------------- | ------------------------- | -------------------------------------------------------------------------------------------- |
| GAM-2.1-01 | Khách du lịch | Cổng khám phá hoặc mobile | Mở bản đồ → đếm đủ 18 địa điểm ở ba miền và kiểm tra Hoàng Sa, Trường Sa.                    |
| GAM-2.1-02 | Khách du lịch | Cổng khám phá hoặc mobile | Vị trí trong bán kính 5 km → mở khóa điểm. Xa hơn → thấy khoảng cách tới điểm gần nhất.      |
| GAM-2.1-03 | Khách du lịch | Cổng khám phá hoặc mobile | Mở khóa thành công → lớp phủ tan quanh điểm và ghim có ngày mở.                              |
| GAM-2.1-04 | Khách du lịch | Cổng khám phá hoặc mobile | Chọn ghim → thẻ hiển thị trạng thái, ngày mở và lối xem tour tới điểm.                       |
| GAM-2.1-05 | Khách du lịch | Cổng khám phá hoặc mobile | Hoàn thành các điểm trong một miền → tiến độ và huy hiệu Trọn miền cập nhật.                 |
| GAM-2.1-06 | Khách du lịch | Cổng khám phá hoặc mobile | Còn điểm chưa mở → xem gợi ý → có điểm tiếp theo cùng tour tới đó.                           |
| GAM-2.2-01 | Khách du lịch | Cổng khám phá hoặc mobile | Đổi ngoại hình, tên, trang phục, phụ kiện hoặc chọn ngẫu nhiên → nhân vật phản ánh lựa chọn. |
| GAM-2.2-02 | Khách du lịch | Cổng khám phá hoặc mobile | Lần đầu mở app → chọn một nhân vật dựng sẵn → sử dụng được nhân vật đã chọn.                 |
| GAM-2.2-03 | Khách du lịch | Cổng khám phá hoặc mobile | Đăng nhập lần đầu → nhân vật mặc định mang tên người dùng.                                   |
| GAM-2.2-04 | Khách du lịch | Cổng khám phá hoặc mobile | Check-in ở điểm mới → nhân vật xuất hiện ở vị trí check-in gần nhất.                         |
| GAM-2.3-01 | Khách du lịch | Cổng khám phá hoặc mobile | Hai người bằng số điểm đã mở → người mở trước xếp trên.                                      |
| GAM-2.3-02 | Khách du lịch | Cổng khám phá hoặc mobile | Đổi giữa mọi lúc, tháng này và bảy ngày qua → bảng xếp hạng dùng đúng khoảng thời gian.      |
| GAM-2.3-03 | Khách du lịch | Cổng khám phá hoặc mobile | Mở bảng xếp hạng → thấy bục ba người đầu, bảng mười người và vị trí của mình.                |
| GAM-2.3-04 | Khách du lịch | Cổng khám phá hoặc mobile | Mở màn đầu mobile → thấy bảng xếp hạng thu nhỏ.                                              |

### MOB

| Mã     | Tác nhân      | Phạm vi phụ trách         | Kết quả cần quan sát                                                                     |
| ------ | ------------- | ------------------------- | ---------------------------------------------------------------------------------------- |
| MOB-01 | Khách du lịch | Cổng khám phá hoặc mobile | Mở Mở khoá Việt Nam → thấy nhân vật, số điểm, bản đồ thu nhỏ, nút check-in và bảng hạng. |

### ORG

| Mã         | Tác nhân                | Phạm vi phụ trách   | Kết quả cần quan sát                                                                                          |
| ---------- | ----------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------- |
| ORG-3.1-01 | Người dùng doanh nghiệp | Quản trị và backend | Mở hồ sơ doanh nghiệp → thông tin chung, logo và hotline thuộc đúng đơn vị.                                   |
| ORG-3.1-02 | Người dùng doanh nghiệp | Quản trị và backend | Doanh nghiệp nộp giấy tờ → quản trị duyệt → hồ sơ phản ánh kết quả xác minh.                                  |
| ORG-3.1-03 | Người dùng doanh nghiệp | Quản trị và backend | Mở cấu hình doanh nghiệp → phân biệt danh mục phòng ban, chức danh và vai trò sự kiện.                        |
| ORG-3.1-04 | Người dùng doanh nghiệp | Quản trị và backend | Cập nhật hồ sơ doanh nghiệp → trang đơn vị trên cổng dùng thông tin cùng nguồn.                               |
| ORG-3.2-01 | Người dùng doanh nghiệp | Quản trị và backend | Mời hoặc nhập nhân viên từ Excel → tra danh sách → kiểm tra được đổi quyền, tạm nghỉ và khóa theo thẩm quyền. |
| ORG-3.2-02 | Người dùng doanh nghiệp | Quản trị và backend | Chọn nhân viên → hồ sơ hiển thị việc được giao và công tháng của đúng người.                                  |
| ORG-3.2-03 | Người dùng doanh nghiệp | Quản trị và backend | Thực hiện chấm công hôm nay → ghi nhận công cho đúng người và ngày.                                           |
| ORG-3.2-04 | Người dùng doanh nghiệp | Quản trị và backend | Chọn tháng → bảng công hiển thị mã X/H/M/T/P/V cho các ngày tương ứng.                                        |
| ORG-3.2-05 | Người dùng doanh nghiệp | Quản trị và backend | Mở đơn từ và quy định → tra được yêu cầu cùng quy định chấm công áp dụng.                                     |
| ORG-3.2-06 | Người dùng doanh nghiệp | Quản trị và backend | Có giờ điểm danh tour → tính công → bảng công của nhân viên phản ánh ngày đi tour.                            |
| ORG-3.3-01 | Người dùng doanh nghiệp | Quản trị và backend | Chọn ngày → xem ai đã bận và sự kiện được giao.                                                               |
| ORG-3.3-02 | Người dùng doanh nghiệp | Quản trị và backend | Giao việc trùng thời gian → nhận cảnh báo trùng lịch.                                                         |
| ORG-3.4-01 | Người dùng doanh nghiệp | Quản trị và backend | Đổi gói dịch vụ → hạn mức hiển thị theo gói áp dụng.                                                          |
| ORG-3.4-02 | Người dùng doanh nghiệp | Quản trị và backend | Mua thêm SMS thành công → hạn mức phản ánh số đã mua.                                                         |
| ORG-3.4-03 | Người dùng doanh nghiệp | Quản trị và backend | Chọn chuyển khoản VietQR hoặc thẻ → kết quả giao dịch được ghi nhận theo phương thức đã chọn.                 |
| ORG-3.4-04 | Người dùng doanh nghiệp | Quản trị và backend | Mở giao dịch đã hoàn tất → tra được lịch sử và hóa đơn VAT tương ứng.                                         |

### SYS

| Mã         | Tác nhân               | Phạm vi phụ trách                | Kết quả cần quan sát                                                                                  |
| ---------- | ---------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------- |
| SYS-4.1-01 | Người dùng tài khoản   | FE xác thực và dịch vụ tài khoản | Nhập điện thoại → nhận OTP qua SMS → mã hợp lệ cho phép mở phiên.                                     |
| SYS-4.1-02 | Người dùng tài khoản   | FE xác thực và dịch vụ tài khoản | Chọn từng nhà cung cấp → hoàn tất xác thực → bổ sung điện thoại nếu được yêu cầu.                     |
| SYS-4.1-03 | Người dùng tài khoản   | FE xác thực và dịch vụ tài khoản | Chọn loại cá nhân hoặc doanh nghiệp → đăng ký → tài khoản có đúng loại.                               |
| SYS-4.1-04 | Người dùng tài khoản   | FE xác thực và dịch vụ tài khoản | Cùng một người dùng nhiều cách đăng nhập → gộp → truy cập cùng tài khoản.                             |
| SYS-4.1-05 | Người dùng tài khoản   | FE xác thực và dịch vụ tài khoản | Đăng nhập lần lượt bằng ba loại → nhận đúng khu vực và menu.                                          |
| SYS-4.1-06 | Người dùng tài khoản   | FE xác thực và dịch vụ tài khoản | Thử bốn vai trò doanh nghiệp → chỉ mục và thao tác theo quyền được cấp mới khả dụng.                  |
| SYS-4.1-07 | Người dùng tài khoản   | FE xác thực và dịch vụ tài khoản | Mở menu tài khoản → truy cập hồ sơ, chuyển tài khoản, nâng cấp hoặc đăng xuất theo điều kiện áp dụng. |
| SYS-4.1-08 | Người dùng tài khoản   | FE xác thực và dịch vụ tài khoản | Người đã có hồ sơ → mở form hỗ trợ → các trường tương ứng được điền sẵn.                              |
| SYS-4.2-01 | Người điều hành        | Quản trị và backend              | Có hoạt động → mở chuông → thấy nội dung của tài khoản hiện tại.                                      |
| SYS-4.2-02 | Hệ thống               | Mobile                           | Có thông báo cho người dùng mobile → thiết bị được phép nhận hiển thị thông báo đẩy.                  |
| SYS-4.2-03 | Hệ thống               | Backend SMS                      | Gửi SMS qua hàng đợi → theo dõi kết quả và đối chiếu hạn mức của đúng doanh nghiệp.                   |
| SYS-4.3-01 | Quản trị viên hệ thống | Quản trị và backend              | Quản trị viên mở tổng quan → thấy số liệu toàn hệ thống.                                              |
| SYS-4.3-02 | Quản trị viên hệ thống | Quản trị và backend              | Duyệt, khóa rồi mở lại doanh nghiệp theo quyền → hồ sơ và trạng thái phản ánh từng thao tác.          |
| SYS-4.3-03 | Quản trị viên hệ thống | Quản trị và backend              | Tra một tài khoản và sự kiện của nhiều đơn vị → nhìn thấy đúng dữ liệu trong khu vực hệ thống.        |
| SYS-4.3-04 | Quản trị viên hệ thống | Quản trị và backend              | Tìm hành động theo điều kiện → thấy người và thời điểm → lưu được tệp kết quả.                        |
| SYS-4.3-05 | Quản trị viên hệ thống | Quản trị và backend              | Sửa hạn mức mặc định, nhà cung cấp SMS, brandname → lưu → đọc lại đúng cấu hình.                      |

### LINK

| Mã      | Tác nhân              | Phạm vi phụ trách              | Kết quả cần quan sát                                                                       |
| ------- | --------------------- | ------------------------------ | ------------------------------------------------------------------------------------------ |
| LINK-01 | Các phân hệ liên quan | Quản trị và dịch vụ liên thông | Công ty chưa xác minh → đăng tour → bị chặn theo trạng thái hồ sơ.                         |
| LINK-02 | Các phân hệ liên quan | Quản trị và dịch vụ liên thông | Chọn nhân viên để giao hạng mục → hạng mục tham chiếu đúng nhân viên trong tổ chức.        |
| LINK-03 | Các phân hệ liên quan | Quản trị và dịch vụ liên thông | Có người chưa điểm danh → nhắc → dịch vụ thông báo nhận đúng đối tượng.                    |
| LINK-04 | Các phân hệ liên quan | Cổng khách và backend          | Chọn địa điểm chưa mở → gợi ý tour có điểm đến phù hợp.                                    |
| LINK-05 | Các phân hệ liên quan | Cổng khách và backend          | Nếu đề xuất được duyệt, khách được điểm danh trong tour → địa điểm tương ứng được mở khóa. |
| LINK-06 | Các phân hệ liên quan | Quản trị và dịch vụ liên thông | Chấm điểm danh trong tour → bảng công dùng đúng giờ được ghi nhận.                         |
| LINK-07 | Các phân hệ liên quan | Quản trị và dịch vụ liên thông | Quản trị duyệt giấy tờ → hồ sơ doanh nghiệp phản ánh cùng kết quả.                         |

### FE

| Mã          | Tác nhân                       | Phạm vi phụ trách   | Kết quả cần quan sát                                                                               |
| ----------- | ------------------------------ | ------------------- | -------------------------------------------------------------------------------------------------- |
| FE-AUTH-001 | Khách                          | FE quản trị         | Khách mở trang cần quyền → đăng nhập đúng ở dev → trở về URL yêu cầu nếu đủ quyền.                 |
| FE-AUTH-002 | Khách                          | FE quản trị         | Gửi email hợp lệ ngoài danh sách → thấy thông báo chung và liên kết về đăng nhập.                  |
| FE-AUTH-003 | Khách có token                 | FE quản trị         | Thiếu token → mở liên kết → thấy cảnh báo. Token hợp lệ → gửi mật khẩu khớp → có thể về đăng nhập. |
| FE-AUTH-004 | Đã đăng nhập                   | FE quản trị         | Sai mật khẩu cũ → lỗi tại trường. Đúng mật khẩu cũ → lưu thành công và xóa dữ liệu ba trường.      |
| FE-NAV-002  | Đã qua kiểm tra truy cập       | FE quản trị         | Mở đường dẫn chưa khai báo sau khi qua kiểm tra quyền → thấy 404 và nút về trang đầu.              |
| FE-NAV-003  | Người đang mở trang            | FE quản trị         | Trang render lỗi → chọn thử lại → boundary yêu cầu render lại.                                     |
| FE-NAV-004  | Đã đăng nhập, ngoài production | FE quản trị         | Mở UI kit ở dev → thử điều khiển mẫu → trạng thái minh họa thay đổi.                               |
| FE-EVT-013  | Người điều hành                | Quản trị và backend | Gõ từ khóa → gửi → trang nhận q và trả kết quả theo quyền.                                         |
