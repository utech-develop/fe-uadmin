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
2. Nhóm [auth-admin](https://api.lienketstudio.io.vn/v3/api-docs/auth-admin) có `POST /auth/admin/otp` (phone), `POST /auth/admin/verify` (phone, code, platform WEB), `GET /auth/admin/me` (Bearer), refresh và logout. Các đường dẫn dùng tiền tố `/api/v1`. OTP có 6 chữ số, hiệu lực theo `expiresInSeconds`. App dùng refreshToken để gia hạn phiên ([ADR 0015](../decisions/0015-gia-han-phien.md)) và đăng xuất.
3. Ngày 17/12/2026 các danh sách nghiệp vụ trả về rỗng và `companies/{id}` trả 404.

4. `auth/admin/verify` và `auth/admin/me` cần trả `companyId` cho `BUSINESS_OWNER`. App đã đọc trường này; thiếu thì tài khoản doanh nghiệp đăng nhập được nhưng chưa dùng được khu vực làm việc ([ADR 0014](../decisions/0014-ba-loai-tai-khoan.md)).

5. Kho tệp chưa cấu hình: ngày 25/12/2026 `GET companies/{id}/verification/documents/{fileId}` trả 422 "Chưa cấu hình đầy đủ thông tin R2". Doanh nghiệp chưa tải được giấy tờ lên và quản trị viên chưa mở được.
6. Thông báo lỗi của nhóm `verification` bị vỡ mã hoá chữ. App không hiện các câu này mà dùng câu chung theo mã lỗi.

## Đăng nhập và đăng ký

Chỉ server của app gọi các API này, trình duyệt không gọi được qua BFF. Đã đối chiếu mã nguồn backend ngày 24/12/2026.

| Endpoint                                        | Ghi chú                                                                                                                                                                              |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST auth/admin/otp`, `POST auth/admin/verify` | Nhận `SUPER_ADMIN`, `BUSINESS_OWNER`, `INDIVIDUAL`. Số chưa có tài khoản trả 401                                                                                                     |
| `POST auth/admin/session/refresh`               | `refreshToken`. Trả cặp token mới kèm hồ sơ; token cũ hỏng ngay, sai trả 401                                                                                                         |
| `POST signups`                                  | `accountType`, `fullName`, `phone`, `email`, `termsAccepted`; doanh nghiệp thêm `companyName`, `companyType`; cá nhân có thể gửi `inviteCode`. Trả `signupId`, `otpExpiresInSeconds` |
| `POST signups/{id}/confirm`                     | `code`. Tạo tài khoản, không trả token. Trùng email hoặc số điện thoại trả 409                                                                                                       |

`companyType` nhận `TRAVEL_DOMESTIC`, `TRAVEL_INTL`, `AGENCY`, `EVENT`, `OTHER`. Lỗi nghiệp vụ trả 422 kèm câu tiếng Việt trong `detail`.

Lỗi 409 khi đăng ký `INDIVIDUAL` (ràng buộc cũ của bảng `sys_signup`) đã được backend sửa bằng migration `V10` ngày 25/12/2026.

## API còn thiếu

| Thiếu                                                    | App đang làm gì thay                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Tour của công ty, gồm bản nháp và tour chờ duyệt         | Dùng API đề xuất; thiếu thì danh sách chỉ có tour đã đăng của công ty                                |
| Tour chờ duyệt cho quản trị viên, xem nội dung tour nháp | Quản trị viên nhập mã số tour, chỉ thấy lịch khởi hành để đối chiếu                                  |
| Danh sách đặt chỗ của công ty                            | Dùng API đề xuất; thiếu thì tra từng đặt chỗ bằng mã và số điện thoại                                |
| Báo giá tour riêng; phía doanh nghiệp gửi hồ sơ xác minh | Dùng API đề xuất; thiếu thì trang báo chưa hỗ trợ                                                    |
| Danh sách mọi doanh nghiệp, khoá hoặc mở doanh nghiệp    | Dùng API đề xuất; thiếu thì hiện danh sách chờ duyệt, hoặc mở bằng mã số                             |
| Sửa, huỷ, xoá sự kiện; lưu nháp; sửa người tham gia      | Không có nút tương ứng                                                                               |
| Sửa, xoá điểm dừng, giai đoạn, việc, thành viên          | Chỉ thêm; việc đổi được trạng thái                                                                   |
| Xoá danh mục cấu hình, giấy tờ                           | Không có nút tương ứng                                                                               |
| Tải tệp, tải ảnh                                         | Dán liên kết `https`                                                                                 |
| Luồng thông báo của người dùng                           | Chuông ghép từ lời nhắc đã gửi của 5 sự kiện gần nhất, đơn chờ duyệt và hồ sơ doanh nghiệp chờ duyệt |
| Gửi vé cho khách                                         | Chỉ ghi nhận đã gửi; người dùng tự gửi mã vé                                                         |
| Đơn giá SMS                                              | Giá hiện sau khi tạo đơn                                                                             |

## API đề xuất

Prototype mới cần các API dưới đây. Backend thật chưa có; **chỉ backend giả lập** (`mock-api/workspace.mjs`, `mock-api/verification.mjs`, `mock-api/system.mjs`) trả lời. Ở dev và staging, BFF dùng lại phần này cho endpoint `admin/*` mà backend trả 404 ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)). Đường dẫn và quyền đã có trong [bff-rules.ts](../../src/shared/api/bff-rules.ts), kiểu dữ liệu trong [contract.ts](../../src/shared/api/contract.ts). Cần backend chốt tên trường trước khi làm thật.

| Endpoint                                                             | Quyền                      | Dùng ở                                                             |
| -------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------ |
| `GET tours/companies/{company}`                                      | tour:read                  | Danh sách tour mọi trạng thái, tổng quan                           |
| `GET tours/companies/{company}/{slug}`                               | tour:read                  | Chi tiết tour nháp, bị trả lại, tạm ẩn                             |
| `PATCH tours/{id}/companies/{company}/visibility`                    | tour:manage                | Tạm ẩn, hiện lại tour                                              |
| `POST tours/{id}/companies/{company}/departures/{departure}/event`   | tour:manage                | Tạo đoàn (sự kiện) từ ngày khởi hành                               |
| `GET bookings/companies/{company}`                                   | booking:manage             | Danh sách giữ chỗ, tổng quan                                       |
| `POST bookings/{code}/ticket?phone=`                                 | booking:manage             | Xếp giữ chỗ đã thanh toán vào đoàn                                 |
| `GET quotes/companies/{company}`                                     | booking:manage             | Yêu cầu báo giá                                                    |
| `POST quotes/companies/{company}/{id}/versions`                      | booking:manage             | Gửi, sửa báo giá                                                   |
| `PATCH quotes/companies/{company}/{id}/status`                       | booking:manage             | Khách đồng ý, nhận cọc, mất khách                                  |
| `POST quotes/companies/{company}/{id}/event`                         | booking:manage             | Tạo đoàn từ báo giá đã cọc                                         |
| `GET sales/me`, `POST sales/me/join`                                 | sale:read                  | Danh sách tour và tham gia bằng mã mời. Server gắn actorUserId.    |
| `POST sales/me/demo-approval`                                        | sale:read                  | Chỉ giả lập duyệt, không triển khai trên backend thật.             |
| `GET`, `PUT companies/{company}/verification`                        | organization:read/manage   | Nháp xác minh, dùng thử                                            |
| `POST`, `DELETE companies/{company}/verification/files/{kind}`       | organization:manage        | Tải, xoá giấy tờ hoặc LOGO (multipart)                             |
| `POST companies/{company}/verification`                              | organization:manage        | Gửi hồ sơ xác minh                                                 |
| `GET admin/overview`                                                 | system.overview:read       | Tổng quan hệ thống                                                 |
| `GET admin/organizations`, `GET admin/organizations/{id}`            | system.organization:read   | Danh sách tổ chức; trạng thái khoá và SMS của một tổ chức          |
| `POST admin/organizations`                                           | system.organization:manage | Thêm tổ chức kèm chủ tài khoản, duyệt ngay                         |
| `PATCH admin/organizations/{id}/status`                              | system.organization:manage | Khoá (kèm `reason`), mở khoá                                       |
| `PATCH admin/organizations/{id}/sms-quota`                           | system.organization:manage | Đổi hạn mức SMS tháng                                              |
| `GET admin/accounts`, `GET admin/accounts/{id}`                      | system.account:read        | Danh sách, chi tiết tài khoản                                      |
| `POST admin/accounts`, `POST admin/accounts/{id}/invitation`         | system.account:manage      | Thêm tài khoản, gửi lại lời mời                                    |
| `PATCH admin/accounts/{id}/status`, `PATCH admin/accounts/{id}/type` | system.account:manage      | Khoá, mở khoá; cấp, gỡ quyền quản trị                              |
| `GET admin/events`                                                   | system.event:read          | Sự kiện toàn hệ thống                                              |
| `GET admin/audit-log`                                                | system.audit:read          | Nhật ký hoạt động                                                  |
| `GET`, `PUT admin/settings`                                          | system.setting:manage      | Cài đặt hệ thống                                                   |
| `GET`, `PATCH users/me`                                              | đã đăng nhập               | Hồ sơ cá nhân, đổi họ tên. Phiên đọc lại tên từ đây.               |
| `POST users/me/phone`, `POST users/me/phone/confirmation`            | đã đăng nhập               | Đổi số đăng nhập bằng OTP. `developmentCode` chỉ có ở bản giả lập. |

Trường mới trên kiểu cũ: `TourDeparture.eventCode`; trạng thái giữ chỗ `TICKETED`; `Company.verifyStatus` có thêm `UNVERIFIED`.

Lỗi theo ô trả 422 kèm `errors: [{ field, message }]`. Khi khoá tài khoản hoặc tổ chức, backend phải thu hồi phiên đang mở; app không tự làm được việc này. `admin/audit-log` phải che số điện thoại, không ghi token.

## Cần làm rõ

- `Employee` không trả `userId`, trong khi thêm thành viên vào sự kiện cần `userId`.
- `assigneeId` của việc là id nhân viên hay id người dùng. App đang gửi id nhân viên.
- `TourDetail` không trả `description` và `categoryId`; cẩm nang không trả `status`. Form sửa không điền sẵn được các ô này.
- `checkoutUrl` của đơn VietQR là nội dung QR hay trang thanh toán. App vẽ QR của liên kết và có nút mở.
- Nộp thêm giấy tờ có đưa hồ sơ bị từ chối về chờ duyệt không. Backend giả lập đang giả định là có.
- Sửa tour đã đăng có phải duyệt lại không.
- Lệnh đổi trạng thái ngày khởi hành, đặt chỗ có báo cho khách không.

Đã đối chiếu mã nguồn. Khi tạo và sửa tour, backend giả lập hỗ trợ thêm `saleMode` (JOIN, PRIVATE, BOTH), `minGroupSize`, `referencePrice`, `pickup`, `summary`. Cần xác nhận các trường này với backend thật.
