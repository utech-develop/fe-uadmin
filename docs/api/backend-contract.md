# Hợp đồng backend

Ghi lại những điều Swagger không nói và những chỗ backend còn thiếu. Danh sách endpoint app đang dùng nằm trong [bff-rules.ts](../../src/shared/api/bff-rules.ts), kiểu dữ liệu trong [contract.ts](../../src/shared/api/contract.ts).

Nguồn: Swagger của dự án, nhóm `travel-admin` và `organization-admin`, đọc ngày 17/12/2026; phần tour, báo giá, xác minh, thông báo và cài đặt đọc lại cùng mã nguồn backend ngày 27/12/2026.

## Giá trị hợp lệ

Swagger khai báo các trường này là chuỗi tự do. Giá trị dưới đây tìm được bằng cách gửi thử lên bộ kiểm tra dữ liệu của backend. **Cần backend xác nhận.**

| Trường                      | Giá trị                                                                               |
| --------------------------- | ------------------------------------------------------------------------------------- |
| Loại sự kiện                | `TOUR`, `EVENT`, `OTHER`                                                              |
| Trạng thái việc             | `TODO`, `DOING`, `DONE`                                                               |
| Điểm danh                   | `PRESENT`, `LATE`, `ABSENT`, `EXCUSED`; khi đọc có thêm `NOT_CHECKED`                 |
| Vé                          | `NOT_SENT`, `SENT`, `RECEIVED`                                                        |
| Thanh toán, hoá đơn         | `PENDING`, `SUCCESS`, `FAILED`, `REFUNDED`, `EXPIRED`; `DRAFT`, `ISSUED`, `CANCELLED` |
| Đối tượng nhận, kênh nhắc   | `ALL`, `NOT_CHECKED`; `APP`, `SMS`                                                    |
| Giới tính                   | `MALE`, `FEMALE`, `OTHER`                                                             |
| Ngày khởi hành              | `OPEN`, `CLOSED`, `CANCELLED`                                                         |
| Đặt chỗ                     | `REQUESTED` (mới gửi), `CONFIRMED`, `PAID`, `TICKETED`, `CANCELLED`, `EXPIRED`        |
| Cẩm nang                    | `DRAFT`, `PUBLISHED`, `HIDDEN`                                                        |
| Dịch vụ trong tour          | `INCLUDED`, `EXCLUDED`                                                                |
| Danh mục cấu hình           | `DEPARTMENT`, `POSITION`, `EVENT_ROLE`                                                |
| Quyền, trạng thái nhân viên | `MANAGER`, `OPERATOR`, `GUIDE`; `ACTIVE`, `ON_LEAVE`, `LOCKED`, `LEFT`                |
| Ký hiệu công                | `X`, `H`, `M`, `T`, `P`, `V`                                                          |
| Lịch phân công              | `EVENT`, `SHIFT`, `BUSY`                                                              |
| Giấy tờ                     | `BUSINESS_REG`, `TRAVEL_LICENSE`, `REP_ID`, `OTHER`                                   |
| Thanh toán, chu kỳ          | `VIETQR`, `CARD`; `MONTH`, `YEAR`                                                     |

Trạng thái thanh toán và hoá đơn lấy từ mã nguồn backend, chưa quan sát trên bản ghi thật. App dịch các giá trị dự đoán và hiện nguyên văn giá trị lạ.

## Cần sửa trước khi dùng thật

1. Cần xác nhận từng API nghiệp vụ tự kiểm tra Bearer token và quyền của người gọi.
2. Nhóm [auth-admin](https://api.lienketstudio.io.vn/v3/api-docs/auth-admin) có `POST /auth/admin/otp` (phone), `POST /auth/admin/verify` (phone, code, platform WEB), `GET /auth/admin/me` (Bearer), refresh và logout. Các đường dẫn dùng tiền tố `/api/v1`. OTP có 6 chữ số, hiệu lực theo `expiresInSeconds`. App dùng refreshToken để gia hạn phiên ([ADR 0015](../decisions/0015-gia-han-phien.md)) và đăng xuất.
3. Ngày 17/12/2026 các danh sách nghiệp vụ trả về rỗng và `companies/{id}` trả 404.

4. `auth/admin/verify` và `auth/admin/me` cần trả `companyId` cho `BUSINESS_OWNER`. App đã đọc trường này; thiếu thì tài khoản doanh nghiệp đăng nhập được nhưng chưa dùng được khu vực làm việc ([ADR 0014](../decisions/0014-ba-loai-tai-khoan.md)).

5. Kho tệp chưa cấu hình: ngày 25/12/2026 `GET companies/{id}/verification/documents/{fileId}` trả 422 "Chưa cấu hình đầy đủ thông tin R2". Doanh nghiệp chưa tải được giấy tờ và ảnh tour lên, quản trị viên chưa mở được giấy tờ.
6. Thông báo lỗi của nhóm `verification` bị vỡ mã hoá chữ. App không hiện các câu này mà dùng câu chung theo mã lỗi.

7. Chi tiết tour không trả `code`, `summary`, `meetingPoint`, `saleMode`, `privateMinPax`, `privateRefPrice`, `description`. Form sửa phải nhập lại các phần này, có cảnh báo trên trang.
8. `POST tours/{id}/publish` không kiểm tra ảnh, lịch trình, dịch vụ. App chỉ bật nút khi đủ điều kiện.
9. Khi gửi hồ sơ xác minh, câu trả lời chỉ được lưu trong `snapshot`; mã số thuế, địa chỉ, hotline không chép sang doanh nghiệp. Lý do từ chối có lưu nhưng không trả về, nên app hiện câu chung.
10. `companies/{id}` không trả `companyType`. App chưa biết doanh nghiệp có làm lữ hành không nên chỉ nhắc giấy phép lữ hành; backend chặn khi gửi thiếu.
11. Ngày 29/12/2026, `guides/categories`, `tours/categories`, `destinations`, `companies/plans` đều trả danh sách rỗng. Không có API tạo, migration không nạp sẵn. Cẩm nang bắt buộc có chủ đề nên chưa lưu được bài.

## Quy ước app tự đặt

- **Hồ sơ xác minh**: `snapshot` là các ô của form theo tên trong [verification.ts](../../src/features/organization/types/verification.ts), thêm `form` gồm phần đã xong, tệp đã tải, giờ lưu, đã chọn dùng thử. Mỗi lần lưu gửi cả hồ sơ.
- **Cài đặt hệ thống**: mỗi ô là một `key` ([system.ts](../../src/features/system/types/system.ts)). Backend lưu nhưng chưa đọc các giá trị này ở đâu.
- **Tệp tải lên** tối đa 4 MB. Backend nhận 10 MB cho ảnh, 15 MB cho giấy tờ, nhưng Vercel giới hạn khoảng 4,5 MB mỗi yêu cầu.
- **Chuông** lấy 30 thông báo mới nhất rồi bỏ kênh SMS, vì backend chưa lọc theo kênh. Số chưa đọc lấy từ `unread-count`, tính cả thông báo cũ hơn 30 cái đó.
- **Quản trị viên gửi thông báo** qua `POST system/admin/notifications` cần mã tài khoản nhận. Backend chưa có API liệt kê tài khoản nên với dữ liệu thật app chỉ biết mã của chủ sự kiện, tra bằng `events/{code}`.
- **Tạo đoàn từ ngày khởi hành**: app gọi `POST events` kèm `departureId`, rồi thêm từng điểm dừng theo lịch trình tour. Mã đoàn của một ngày đọc từ danh sách sự kiện.
- **Xếp khách vào đoàn**: app tìm đoàn của ngày khởi hành trong `events` (chưa có thì tạo), gọi `PATCH bookings/{code}/status` với `TICKETED`, rồi thêm từng khách qua `POST events/{id}/participants`. Đổi trạng thái trước để bấm lại không thêm trùng khách. Backend chưa gắn khách với đặt chỗ (`booking_id`), và chỉ biết tên người đặt nên khách đi cùng có tên tạm “(khách 2)”.
- **Người duyệt đơn**: `approverId` là mã nhân viên, không phải mã tài khoản. BFF lấy dòng `OWNER` trong danh sách nhân viên, dòng này backend tạo khi đăng ký.
- **Mã mời nhân viên** app đưa ra là `<mã công ty>-<token>`, vì `invitations/accept` cần cả hai. Backend chỉ nhận khi số điện thoại của tài khoản trùng số được mời và mã chưa quá 7 ngày.
- **Chấm vào, chấm ra** dùng giờ của server. Từ lúc vào đến lúc ra, backend ghi công là `V`; màn Hôm nay hiện “Đang làm”, bảng công tháng vẫn hiện `V`.
- Backend không cho đổi nhân viên `INVITED` hoặc `LEFT`. Mời lại cùng số điện thoại thì nhận mã mới.

## Đăng nhập và đăng ký

Chỉ server của app gọi các API này, trình duyệt không gọi được qua BFF. Đã đối chiếu mã nguồn backend ngày 24/12/2026.

| Endpoint                                        | Ghi chú                                                                                                                                                                                                                                  |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST auth/admin/otp`, `POST auth/admin/verify` | Nhận `SUPER_ADMIN`, `BUSINESS_OWNER`, `INDIVIDUAL`. Số chưa có tài khoản trả 401                                                                                                                                                         |
| `POST auth/admin/session/refresh`               | `refreshToken`. Trả cặp token mới kèm hồ sơ; token cũ hỏng ngay, sai trả 401                                                                                                                                                             |
| `POST signups`                                  | `accountType`, `fullName`, `phone`, `email`, `termsAccepted`; doanh nghiệp thêm `companyName`, `companyType`; cá nhân có thể gửi `inviteCode`. Trả `signupId`, `otpExpiresInSeconds`, `otpChannels` (`SMS`, `EMAIL`; mặc định chỉ email) |
| `POST signups/{id}/confirm`                     | `code`. Tạo tài khoản, không trả token. Trùng email hoặc số điện thoại trả 409                                                                                                                                                           |

`companyType` nhận `TRAVEL_DOMESTIC`, `TRAVEL_INTL`, `AGENCY`, `EVENT`, `OTHER`. Lỗi nghiệp vụ trả 422 kèm câu tiếng Việt trong `detail`.

Lỗi 409 khi đăng ký `INDIVIDUAL` (ràng buộc cũ của bảng `sys_signup`) đã được backend sửa bằng migration `V10` ngày 25/12/2026.

## API còn thiếu

| Thiếu                                                 | App đang làm gì thay                                                     |
| ----------------------------------------------------- | ------------------------------------------------------------------------ |
| Tour của công ty, gồm bản nháp và tour tạm ẩn         | Dùng API đề xuất; thiếu thì danh sách chỉ có tour đã đăng của công ty    |
| Danh sách đặt chỗ của công ty                         | Dùng API đề xuất; thiếu thì tra từng đặt chỗ bằng mã và số điện thoại    |
| Danh sách mọi doanh nghiệp, khoá hoặc mở doanh nghiệp | Dùng API đề xuất; thiếu thì hiện danh sách chờ duyệt, hoặc mở bằng mã số |
| Sửa, huỷ, xoá sự kiện; lưu nháp; sửa người tham gia   | Không có nút tương ứng                                                   |
| Sửa, xoá điểm dừng, giai đoạn, việc, thành viên       | Chỉ thêm; việc đổi được trạng thái                                       |
| Xoá danh mục cấu hình, giấy tờ                        | Không có nút tương ứng                                                   |
| Tải logo, ảnh bìa cẩm nang                            | Dán liên kết `https`                                                     |
| Gửi vé cho khách                                      | Chỉ ghi nhận đã gửi; người dùng tự gửi mã vé                             |
| Gửi lời nhắc tới người tham gia                       | Lưu và huỷ được; backend chưa có tiến trình gửi                          |
| Đơn giá SMS                                           | Giá hiện sau khi tạo đơn                                                 |

## API đề xuất

Prototype mới cần các API dưới đây. Backend thật chưa có; **chỉ backend giả lập** (`mock-api/workspace.mjs`, `mock-api/verification.mjs`, `mock-api/system.mjs`) trả lời. Ở dev và staging, BFF dùng lại phần này cho endpoint `admin/*` mà backend trả 404 ([ADR 0013](../decisions/0013-du-lieu-mau-khu-quan-tri.md)). Đường dẫn và quyền đã có trong [bff-rules.ts](../../src/shared/api/bff-rules.ts), kiểu dữ liệu trong [contract.ts](../../src/shared/api/contract.ts). Cần backend chốt tên trường trước khi làm thật.

| Endpoint                                                             | Quyền                      | Dùng ở                                                             |
| -------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------ |
| `GET tours/companies/{company}`                                      | tour:read                  | Danh sách tour mọi trạng thái, tổng quan                           |
| `GET tours/companies/{company}/{slug}`                               | tour:read                  | Chi tiết tour nháp, tạm ẩn                                         |
| `GET bookings/companies/{company}`                                   | booking:manage             | Danh sách giữ chỗ, tổng quan                                       |
| `GET sales/me`, `POST sales/me/join`                                 | sale:read                  | Danh sách tour và tham gia bằng mã mời. Server gắn actorUserId.    |
| `POST sales/me/demo-approval`                                        | sale:read                  | Chỉ giả lập duyệt, không triển khai trên backend thật.             |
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
| `GET`, `PATCH users/me`                                              | đã đăng nhập               | Hồ sơ cá nhân, đổi họ tên. Phiên đọc lại tên từ đây.               |
| `POST users/me/phone`, `POST users/me/phone/confirmation`            | đã đăng nhập               | Đổi số đăng nhập bằng OTP. `developmentCode` chỉ có ở bản giả lập. |

Trường mới trên kiểu cũ: `Company.verifyStatus` có thêm `UNVERIFIED`.

Lỗi theo ô trả 422 kèm `errors: [{ field, message }]`. Khi khoá tài khoản hoặc tổ chức, backend phải thu hồi phiên đang mở; app không tự làm được việc này. `admin/audit-log` phải che số điện thoại, không ghi token.

## Cần làm rõ

- `Employee` không trả `userId`, trong khi thêm thành viên vào sự kiện cần `userId`.
- `assigneeId` của việc là id nhân viên hay id người dùng. App đang gửi id nhân viên.
- `TourDetail` không trả `description` và `categoryId`; cẩm nang không trả `status`. Form sửa không điền sẵn được các ô này.
- `checkoutUrl` của đơn VietQR là nội dung QR hay trang thanh toán. App vẽ QR của liên kết và có nút mở.
- Nộp thêm giấy tờ có đưa hồ sơ bị từ chối về chờ duyệt không. Backend giả lập đang giả định là có.
- Lệnh đổi trạng thái ngày khởi hành, đặt chỗ có báo cho khách không.
