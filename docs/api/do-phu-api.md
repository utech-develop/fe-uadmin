# Độ phủ API và màn hình fe-uadmin

Đã đối chiếu mã nguồn với [OpenAPI tổng](https://api.lienketstudio.io.vn/v3/api-docs) và [danh sách nhóm Swagger](https://api.lienketstudio.io.vn/v3/api-docs/swagger-config). Mỗi cặp HTTP method và mẫu đường dẫn tính một lần. Đường dẫn trong bảng đã lược tiền tố chung `/api/v1`.

**106/128 endpoint (82,8%)** của Swagger ngày 29/12/2026 có chỗ gọi trong FE: 98 endpoint qua [BFF](../../src/shared/api/bff-rules.ts), 7 endpoint xác thực, đăng ký gọi từ server và `quote-requests/{id}` BFF gọi để kiểm tra chủ yêu cầu. Đây là kết quả đối chiếu mã nguồn. Phần của doanh nghiệp chưa chạy được trên backend thật vì backend chưa trả `companyId` ([hợp đồng backend](backend-contract.md#cần-sửa-trước-khi-dùng-thật)).

## Danh mục endpoint

### auth-admin (5/5)

| Method | Đường dẫn                     | Tình trạng / chỗ gọi                                     |
| ------ | ----------------------------- | -------------------------------------------------------- |
| GET    | `/auth/admin/me`              | [Đã ghép](../../src/shared/auth/backend-login.server.ts) |
| POST   | `/auth/admin/otp`             | [Đã ghép](../../src/features/auth/api/request-otp.ts)    |
| POST   | `/auth/admin/session/logout`  | [Đã ghép](../../src/shared/auth/auth-options.server.ts)  |
| POST   | `/auth/admin/session/refresh` | [Đã ghép](../../src/shared/auth/backend-login.server.ts) |
| POST   | `/auth/admin/verify`          | [Đã ghép](../../src/shared/auth/backend-login.server.ts) |

### travel-admin (31/31)

| Method | Đường dẫn                                                    | Tình trạng / chỗ gọi                                                   |
| ------ | ------------------------------------------------------------ | ---------------------------------------------------------------------- |
| PATCH  | `/bookings/{code}/status`                                    | [Đã ghép](../../src/features/tours/api/tours-api.ts)                   |
| GET    | `/events`                                                    | [Đã ghép](../../src/shared/data/events.ts)                             |
| POST   | `/events`                                                    | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| GET    | `/events/{code}`                                             | [Đã ghép](../../src/features/system/api/system-api.ts) (quản trị viên) |
| GET    | `/events/{eventId}/members`                                  | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| POST   | `/events/{eventId}/members`                                  | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| GET    | `/events/{eventId}/participants`                             | [Đã ghép](../../src/shared/data/events.ts)                             |
| POST   | `/events/{eventId}/participants`                             | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| POST   | `/events/{eventId}/participants/{participantId}/ticket-sent` | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| GET    | `/events/{eventId}/phases`                                   | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| POST   | `/events/{eventId}/phases`                                   | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| GET    | `/events/{eventId}/reminders`                                | [Đã ghép](../../src/shared/data/events.ts)                             |
| POST   | `/events/{eventId}/reminders`                                | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| PATCH  | `/events/{eventId}/reminders/{reminderId}/cancel`            | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| GET    | `/events/{eventId}/stops`                                    | [Đã ghép](../../src/shared/data/events.ts)                             |
| POST   | `/events/{eventId}/stops`                                    | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| GET    | `/events/{eventId}/stops/{stopId}/attendance`                | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| POST   | `/events/{eventId}/stops/{stopId}/attendance`                | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| GET    | `/events/{eventId}/stops/{stopId}/attendance/stats`          | [Đã ghép](../../src/shared/data/events.ts)                             |
| GET    | `/events/{eventId}/tasks`                                    | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| POST   | `/events/{eventId}/tasks`                                    | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| PATCH  | `/events/{eventId}/tasks/{taskId}/status`                    | [Đã ghép](../../src/features/events/api/events-api.ts)                 |
| POST   | `/guides/admin`                                              | [Đã ghép](../../src/features/tours/api/tours-api.ts)                   |
| PUT    | `/guides/admin/{id}`                                         | [Đã ghép](../../src/features/tours/api/tours-api.ts)                   |
| POST   | `/tours/companies/{companyId}`                               | [Đã ghép](../../src/features/tours/api/tours-api.ts)                   |
| PUT    | `/tours/{tourId}/companies/{companyId}`                      | [Đã ghép](../../src/features/tours/api/tours-api.ts)                   |
| PUT    | `/tours/{tourId}/content`                                    | [Đã ghép](../../src/features/tours/api/tours-api.ts)                   |
| GET    | `/tours/{tourId}/departures`                                 | [Đã ghép](../../src/shared/data/tours.ts)                              |
| POST   | `/tours/{tourId}/departures`                                 | [Đã ghép](../../src/features/tours/api/tours-api.ts)                   |
| PUT    | `/tours/{tourId}/departures/{departureId}`                   | [Đã ghép](../../src/features/tours/api/tours-api.ts)                   |
| PATCH  | `/tours/{tourId}/departures/{departureId}/status`            | [Đã ghép](../../src/features/tours/api/tours-api.ts)                   |

### organization-admin (34/34)

| Method | Đường dẫn                                                  | Tình trạng / chỗ gọi                                                               |
| ------ | ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| GET    | `/companies/pending`                                       | [Đã ghép](../../src/shared/data/company.ts)                                        |
| GET    | `/companies/{companyId}`                                   | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| PUT    | `/companies/{companyId}`                                   | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| GET    | `/companies/{companyId}/attendance`                        | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| GET    | `/companies/{companyId}/attendance/today`                  | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| GET    | `/companies/{companyId}/documents`                         | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| POST   | `/companies/{companyId}/documents`                         | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| GET    | `/companies/{companyId}/employees`                         | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| POST   | `/companies/{companyId}/employees`                         | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| POST   | `/companies/{companyId}/employees/import`                  | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| GET    | `/companies/{companyId}/employees/{employeeId}`            | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| PATCH  | `/companies/{companyId}/employees/{employeeId}`            | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| PUT    | `/companies/{companyId}/employees/{employeeId}/attendance` | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| GET    | `/companies/{companyId}/employees/{employeeId}/tasks`      | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| GET    | `/companies/{companyId}/invoices`                          | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| PATCH  | `/companies/{companyId}/invoices/{id}`                     | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| POST   | `/companies/{companyId}/orders`                            | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| POST   | `/companies/{companyId}/orders/{id}/settlement`            | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| GET    | `/companies/{companyId}/payments`                          | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| GET    | `/companies/{companyId}/policy`                            | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| PUT    | `/companies/{companyId}/policy`                            | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| GET    | `/companies/{companyId}/requests`                          | [Đã ghép](../../src/shared/data/company.ts)                                        |
| PATCH  | `/companies/{companyId}/requests/{id}`                     | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| GET    | `/companies/{companyId}/schedules`                         | [Đã ghép](../../src/features/hr/api/queries.ts)                                    |
| POST   | `/companies/{companyId}/schedules`                         | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| DELETE | `/companies/{companyId}/schedules/{id}`                    | [Đã ghép](../../src/features/hr/api/hr-api.ts)                                     |
| GET    | `/companies/{companyId}/settings`                          | [Đã ghép](../../src/shared/data/company.ts)                                        |
| PUT    | `/companies/{companyId}/settings`                          | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| GET    | `/companies/{companyId}/subscription`                      | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| PATCH  | `/companies/{companyId}/verification`                      | [Đã ghép](../../src/features/organization/api/organization-api.ts)                 |
| GET    | `/companies/{companyId}/verification`                      | [Đã ghép](../../src/features/organization/api/organization-api.ts) (quản trị viên) |
| PATCH  | `/companies/{companyId}/verification/review`               | [Đã ghép](../../src/features/organization/api/organization-api.ts) (quản trị viên) |
| GET    | `/companies/{companyId}/verification/documents`            | [Đã ghép](../../src/features/organization/api/organization-api.ts) (quản trị viên) |
| GET    | `/companies/{companyId}/verification/documents/{fileId}`   | [Đã ghép](../../src/features/organization/api/organization-api.ts) (quản trị viên) |

### system-admin (2/4)

| Method | Đường dẫn                      | Tình trạng / chỗ gọi                                   |
| ------ | ------------------------------ | ------------------------------------------------------ |
| GET    | `/system/admin/permissions`    | Chưa ghép                                              |
| GET    | `/system/admin/roles`          | Chưa ghép                                              |
| GET    | `/system/admin/settings`       | [Đã ghép](../../src/features/system/api/system-api.ts) |
| PUT    | `/system/admin/settings/{key}` | [Đã ghép](../../src/features/system/api/system-api.ts) |

### travel-customer (7/11)

| Method | Đường dẫn                  | Tình trạng / chỗ gọi                                                               |
| ------ | -------------------------- | ---------------------------------------------------------------------------------- |
| POST   | `/bookings`                | Chưa ghép                                                                          |
| GET    | `/bookings/lookup`         | [Đã ghép](../../src/features/tours/api/tours-api.ts)                               |
| GET    | `/bookings/my-trips`       | Chưa ghép                                                                          |
| GET    | `/bookings/{code}`         | Chưa ghép                                                                          |
| GET    | `/destinations`            | [Đã ghép](../../src/shared/data/tours.ts)                                          |
| GET    | `/destinations/{slug}`     | Chưa ghép                                                                          |
| GET    | `/guides`                  | [Đã ghép](../../src/features/tours/api/tours-api.ts)                               |
| GET    | `/guides/categories`       | [Đã ghép](../../src/features/tours/api/tours-api.ts)                               |
| GET    | `/guides/{slug}`           | [Đã ghép](../../src/features/tours/api/tours-api.ts)                               |
| GET    | `/tours/categories`        | [Đã ghép](../../src/shared/data/tours.ts)                                          |
| GET    | `/travel-companies/{slug}` | [Đã ghép](../../src/features/organization/api/organization-api.ts) (quản trị viên) |

### organization-customer (4/5)

| Method | Đường dẫn                                                | Tình trạng / chỗ gọi                                               |
| ------ | -------------------------------------------------------- | ------------------------------------------------------------------ |
| POST   | `/companies`                                             | Chưa ghép                                                          |
| GET    | `/companies/plans`                                       | [Đã ghép](../../src/features/organization/api/organization-api.ts) |
| POST   | `/companies/{companyId}/employees/{employeeId}/clock`    | [Đã ghép](../../src/features/hr/api/hr-api.ts)                     |
| POST   | `/companies/{companyId}/employees/{employeeId}/requests` | [Đã ghép](../../src/features/hr/api/hr-api.ts)                     |
| POST   | `/companies/{companyId}/invitations/accept`              | [Đã ghép](../../src/features/auth/api/profile-api.ts)              |

### auth-customer (0/5)

| Method | Đường dẫn                        | Tình trạng / chỗ gọi |
| ------ | -------------------------------- | -------------------- |
| GET    | `/auth/customer/me`              | Chưa ghép            |
| POST   | `/auth/customer/otp`             | Chưa ghép            |
| POST   | `/auth/customer/session/logout`  | Chưa ghép            |
| POST   | `/auth/customer/session/refresh` | Chưa ghép            |
| POST   | `/auth/customer/verify`          | Chưa ghép            |

### system-customer (2/2)

| Method | Đường dẫn                         | Tình trạng / chỗ gọi                              |
| ------ | --------------------------------- | ------------------------------------------------- |
| GET    | `/system/notifications`           | [Đã ghép](../../src/shared/data/notifications.ts) |
| PATCH  | `/system/notifications/{id}/read` | [Đã ghép](../../src/shared/data/notifications.ts) |

### Chỉ có trong OpenAPI tổng (2/2)

| Method | Đường dẫn       | Tình trạng / chỗ gọi                                 |
| ------ | --------------- | ---------------------------------------------------- |
| GET    | `/tours`        | [Đã ghép](../../src/shared/data/tours.ts)            |
| GET    | `/tours/{slug}` | [Đã ghép](../../src/features/tours/api/tours-api.ts) |

### Thêm từ ngày 24/12/2026 (16/17)

| Method | Đường dẫn                                       | Tình trạng / chỗ gọi                                                     |
| ------ | ----------------------------------------------- | ------------------------------------------------------------------------ |
| PUT    | `/companies/{companyId}/verification/draft`     | [Đã ghép](../../src/features/organization/api/organization-api.ts)       |
| POST   | `/tours/{tourId}/show`                          | [Đã ghép](../../src/features/tours/api/tours-api.ts)                     |
| POST   | `/tours/{tourId}/quote-requests`                | Chưa ghép                                                                |
| POST   | `/tours/{tourId}/publish`                       | [Đã ghép](../../src/features/tours/api/tours-api.ts)                     |
| POST   | `/tours/{tourId}/hide`                          | [Đã ghép](../../src/features/tours/api/tours-api.ts)                     |
| POST   | `/signups`                                      | [Đã ghép](../../src/features/auth/api/signup-actions.ts)                 |
| POST   | `/signups/{signupId}/confirm`                   | [Đã ghép](../../src/features/auth/api/signup-actions.ts)                 |
| POST   | `/quote-requests/{requestId}/status`            | [Đã ghép](../../src/features/tours/api/tours-api.ts)                     |
| GET    | `/quote-requests/{requestId}/quotations`        | [Đã ghép](../../src/shared/data/tours.ts)                                |
| POST   | `/quote-requests/{requestId}/quotations`        | [Đã ghép](../../src/features/tours/api/tours-api.ts)                     |
| POST   | `/quote-requests/{requestId}/event`             | [Đã ghép](../../src/features/tours/api/tours-api.ts)                     |
| POST   | `/companies/{companyId}/verification/submit`    | [Đã ghép](../../src/features/organization/api/organization-api.ts)       |
| POST   | `/companies/{companyId}/verification/documents` | [Đã ghép](../../src/features/organization/api/organization-api.ts)       |
| POST   | `/companies/{companyId}/tour-images`            | [Đã ghép](../../src/features/tours/api/tours-api.ts)                     |
| GET    | `/quote-requests/{requestId}`                   | [Đã ghép](../../src/shared/api/bff.server.ts) (BFF kiểm tra chủ yêu cầu) |
| GET    | `/companies/{companyId}/tour-images/{fileId}`   | [Đã ghép](../../src/features/tours/api/tours-api.ts)                     |
| GET    | `/companies/{companyId}/quote-requests`         | [Đã ghép](../../src/shared/data/tours.ts)                                |

### Thêm ngày 29/12/2026 (3/12)

| Method | Đường dẫn                              | Tình trạng / chỗ gọi                                                   |
| ------ | -------------------------------------- | ---------------------------------------------------------------------- |
| GET    | `/system/notifications/unread-count`   | [Đã ghép](../../src/shared/data/notifications.ts)                      |
| POST   | `/system/notifications/read-all`       | [Đã ghép](../../src/shared/data/notifications.ts)                      |
| POST   | `/system/admin/notifications`          | [Đã ghép](../../src/features/system/api/system-api.ts) (quản trị viên) |
| POST   | `/hubs/notifications/negotiate`        | Chưa ghép                                                              |
| POST   | `/auth/admin/social`                   | Chưa ghép                                                              |
| GET    | `/auth/admin/identities`               | Chưa ghép                                                              |
| POST   | `/auth/admin/identities`               | Chưa ghép                                                              |
| DELETE | `/auth/admin/identities/{provider}`    | Chưa ghép                                                              |
| POST   | `/auth/customer/social`                | Chưa ghép                                                              |
| GET    | `/auth/customer/identities`            | Chưa ghép                                                              |
| POST   | `/auth/customer/identities`            | Chưa ghép                                                              |
| DELETE | `/auth/customer/identities/{provider}` | Chưa ghép                                                              |

### Chưa ghép và lý do

- Thuộc app khách (repo fe-ucms): `auth/customer/*`, `POST bookings`, `bookings/{code}`, `bookings/my-trips`, `destinations/{slug}`, `POST tours/{tourId}/quote-requests`.
- Đăng nhập Google, Facebook (`auth/admin/social`, `auth/admin/identities`): backend trả 422 vì chưa cấu hình ứng dụng Google, Facebook.
- `hubs/notifications/negotiate`: kết nối trực tiếp cần đưa token xuống trình duyệt, trái quy tắc chỉ giữ phiên trong cookie httpOnly. Chuông đọc lại mỗi phút.
- `POST companies`: đăng ký đã tạo doanh nghiệp.
- `system/admin/roles`, `system/admin/permissions`: chỉ đọc, không trả vai trò nào có quyền gì, chưa có màn nào cần.

## Độ phủ theo màn hình

47/50 màn (94,0%) có ít nhất một lời gọi API nghiệp vụ hoặc xác thực. **API đề xuất** chỉ backend giả lập trả lời, xem [hợp đồng backend](backend-contract.md#api-đề-xuất). Đếm theo route, gộp hai ngôn ngữ và các giá trị tham số động. Loại 4 route kỹ thuật khỏi 54 trang: chuyển hướng `/hr`, trang bắt 404, `/forbidden` và `/ui-kit`. Chỉ tính nội dung chính của màn.

| Route                                   | Trạng thái         |
| --------------------------------------- | ------------------ |
| `/`                                     | Có gọi API         |
| `/account/change-password`              | Chỉ ở chế độ mẫu   |
| `/account/profile`                      | Có gọi API đề xuất |
| `/admin`                                | Có gọi API đề xuất |
| `/admin/accounts`                       | Có gọi API đề xuất |
| `/admin/accounts/[id]`                  | Có gọi API đề xuất |
| `/admin/audit-log`                      | Có gọi API đề xuất |
| `/admin/events`                         | Có gọi API đề xuất |
| `/admin/guides`                         | Có gọi API         |
| `/admin/guides/[slug]`                  | Có gọi API         |
| `/admin/guides/new`                     | Có gọi API         |
| `/admin/organizations`                  | Có gọi API         |
| `/admin/organizations/[id]`             | Có gọi API         |
| `/admin/settings`                       | Có gọi API         |
| `/admin/tours`                          | Có gọi API         |
| `/bookings`                             | Có gọi API         |
| `/check-in`                             | Có gọi API         |
| `/events`                               | Có gọi API         |
| `/events/[code]`                        | Có gọi API         |
| `/events/[code]/itinerary`              | Có gọi API         |
| `/events/[code]/itinerary/[stopId]`     | Có gọi API         |
| `/events/[code]/notifications`          | Có gọi API         |
| `/events/[code]/participants`           | Có gọi API         |
| `/events/[code]/phases`                 | Có gọi API         |
| `/events/new`                           | Có gọi API         |
| `/forgot-password`                      | Chỉ ở chế độ mẫu   |
| `/hr/attendance`                        | Có gọi API         |
| `/hr/schedule`                          | Có gọi API         |
| `/hr/staff`                             | Có gọi API         |
| `/hr/staff/[id]`                        | Có gọi API         |
| `/login`                                | Có gọi API         |
| `/notifications`                        | Có gọi API         |
| `/organization/billing`                 | Có gọi API         |
| `/organization/profile`                 | Có gọi API         |
| `/organization/settings`                | Có gọi API         |
| `/quotes`                               | Có gọi API         |
| `/quotes/[id]`                          | Có gọi API         |
| `/register`                             | Có gọi API         |
| `/reset-password`                       | Chỉ ở chế độ mẫu   |
| `/search`                               | Có gọi API         |
| `/stats`                                | Có gọi API         |
| `/tours`                                | Có gọi API         |
| `/tours/[slug]`                         | Có gọi API         |
| `/tours/[slug]/edit`                    | Có gọi API         |
| `/tours/[slug]/bookings`                | Có gọi API đề xuất |
| `/tours/[slug]/departures`              | Có gọi API         |
| `/tours/[slug]/quotes`                  | Có gọi API         |
| `/tours/new`                            | Có gọi API         |
| `/verification`, `/verification/[step]` | Có gọi API         |

Backend cho đăng nhập ba loại tài khoản. Các màn doanh nghiệp, nhân sự và vận hành có chỗ gọi API nhưng chờ backend trả `companyId`. Xem [xác thực backend](../../src/shared/auth/backend-login.server.ts) và [độ phủ yêu cầu chi tiết](../requirements/fe-coverage.md).
