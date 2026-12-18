# Danh mục màn hình

Route trong bảng dùng tiếng Việt mặc định. Thêm tiền tố `/en` để mở bản tiếng Anh. **Đã nối API** nghĩa là màn gọi backend qua BFF; phần còn giới hạn ghi trong đặc tả. Trang chờ đã có khung, quyền và lời báo đang xây dựng. Các dòng **Chưa có route** giữ địa chỉ dự kiến để tra thiết kế. [Yêu cầu hệ thống](../requirements/unou-system-features.md) · [Độ phủ FE](../requirements/fe-coverage.md).

## Truy cập và mật khẩu

| Màn và đặc tả                           | Route                      | Tác nhân hoặc quyền | Yêu cầu liên quan                   | Hiện trạng   |
| --------------------------------------- | -------------------------- | ------------------- | ----------------------------------- | ------------ |
| [Đăng nhập](dang-nhap.md)               | `/login`                   | Khách               | FE-AUTH-001, SYS-4.1-01, SYS-4.1-02 | Đã nối API   |
| [Quên mật khẩu](quen-mat-khau.md)       | `/forgot-password`         | Khách               | FE-AUTH-002                         | Xác thực mẫu |
| [Đặt lại mật khẩu](dat-lai-mat-khau.md) | `/reset-password`          | Khách có token      | FE-AUTH-003                         | Xác thực mẫu |
| [Đổi mật khẩu](doi-mat-khau.md)         | `/account/change-password` | Đã đăng nhập        | FE-AUTH-004                         | Xác thực mẫu |

## Điều hướng và phản hồi

| Màn và đặc tả                               | Route              | Tác nhân hoặc quyền            | Yêu cầu liên quan                              | Hiện trạng      |
| ------------------------------------------- | ------------------ | ------------------------------ | ---------------------------------------------- | --------------- |
| [Thiếu quyền](thieu-quyen.md)               | `/forbidden`       | Đã đăng nhập                   | SYS-4.1-06                                     | Đã có giao diện |
| [Không tìm thấy trang](khong-tim-thay.md)   | `/[...rest]`       | Đã qua kiểm tra truy cập       | FE-NAV-002                                     | Đã có giao diện |
| [Lỗi khi hiển thị](loi-hien-thi.md)         | Theo trang đang mở | Người đang mở trang            | FE-NAV-003                                     | Đã có giao diện |
| [Thư viện giao diện](thu-vien-giao-dien.md) | `/ui-kit`          | Đã đăng nhập, ngoài production | FE-NAV-004                                     | Đã có giao diện |
| [Điều hướng và phiên](khung-ung-dung.md)    | Theo trang đang mở | Đã đăng nhập                   | SYS-4.1-05, SYS-4.1-06, SYS-4.1-07, SYS-4.2-01 | Đã có giao diện |

## Điều hành sự kiện

| Màn và đặc tả                                    | Route                               | Tác nhân hoặc quyền | Yêu cầu liên quan                  | Hiện trạng |
| ------------------------------------------------ | ----------------------------------- | ------------------- | ---------------------------------- | ---------- |
| [Tổng quan](tong-quan.md)                        | `/`                                 | overview:read       | TRV-1.4-01                         | Đã nối API |
| [Sự kiện](su-kien.md)                            | `/events`                           | event:read          | TRV-1.4-01                         | Đã nối API |
| [Tạo sự kiện](tao-su-kien.md)                    | `/events/new`                       | event:create        | TRV-1.4-02                         | Đã nối API |
| [Tổng quan sự kiện](chi-tiet-su-kien.md)         | `/events/[code]`                    | event:read          | TRV-1.4-01, TRV-1.5-03             | Đã nối API |
| [Lịch trình sự kiện](lich-trinh.md)              | `/events/[code]/itinerary`          | event:read          | TRV-1.4-02, TRV-1.5-03             | Đã nối API |
| [Điểm danh tại điểm dừng](diem-danh-tai-diem.md) | `/events/[code]/itinerary/[stopId]` | event:read          | TRV-1.5-01, TRV-1.5-02, TRV-1.5-03 | Đã nối API |
| [Người tham gia](nguoi-tham-gia.md)              | `/events/[code]/participants`       | event:read          | TRV-1.4-04                         | Đã nối API |
| [Phân công của sự kiện](giai-doan.md)            | `/events/[code]/phases`             | event:read          | TRV-1.4-03, LINK-02                | Đã nối API |
| [Thông báo của sự kiện](thong-bao-su-kien.md)    | `/events/[code]/notifications`      | notification:read   | TRV-1.5-04, LINK-03                | Đã nối API |
| [Điểm danh](diem-danh.md)                        | `/check-in`                         | checkin:update      | TRV-1.5-01, TRV-1.5-02, TRV-1.5-03 | Đã nối API |
| [Thông báo](thong-bao.md)                        | `/notifications`                    | notification:read   | TRV-1.5-04, SYS-4.2-03, LINK-03    | Đã nối API |
| [Thống kê](thong-ke.md)                          | `/stats`                            | stats:read          | TRV-1.4-05                         | Đã nối API |
| [Tìm kiếm](tim-kiem.md)                          | `/search`                           | event:read          | FE-EVT-013                         | Đã nối API |

## Tour và đặt chỗ

| Màn và đặc tả                                       | Route                              | Tác nhân hoặc quyền | Yêu cầu liên quan   | Hiện trạng |
| --------------------------------------------------- | ---------------------------------- | ------------------- | ------------------- | ---------- |
| [Tour](tour.md)                                     | `/tours`                           | tour:read           | TRV-1.2-01, LINK-01 | Đã nối API |
| [Chi tiết tour và lịch khởi hành](chi-tiet-tour.md) | `/tours/[slug]`                    | tour:read           | TRV-1.2-02          | Đã nối API |
| [Đăng và sửa tour](dang-tour.md)                    | `/tours/new`, `/tours/[slug]/edit` | tour:manage         | TRV-1.2-01          | Đã nối API |
| [Đặt chỗ](dat-cho.md)                               | `/bookings`                        | booking:manage      | TRV-1.3-04          | Đã nối API |

## Nhân sự

| Màn và đặc tả                               | Route            | Tác nhân hoặc quyền | Yêu cầu liên quan                                       | Hiện trạng |
| ------------------------------------------- | ---------------- | ------------------- | ------------------------------------------------------- | ---------- |
| [Nhân viên](nhan-vien.md)                   | `/hr/staff`      | staff:read          | ORG-3.2-01                                              | Đã nối API |
| [Chi tiết nhân viên](chi-tiet-nhan-vien.md) | `/hr/staff/[id]` | staff:read          | ORG-3.2-02                                              | Đã nối API |
| [Chấm công](cham-cong.md)                   | `/hr/attendance` | attendance:read     | ORG-3.2-03, ORG-3.2-04, ORG-3.2-05, ORG-3.2-06, LINK-06 | Đã nối API |
| [Lịch phân công](lich-phan-cong.md)         | `/hr/schedule`   | schedule:read       | ORG-3.3-01, ORG-3.3-02, LINK-02                         | Đã nối API |

## Tổ chức và tài khoản

| Màn và đặc tả                                     | Route                    | Tác nhân hoặc quyền | Yêu cầu liên quan                              | Hiện trạng |
| ------------------------------------------------- | ------------------------ | ------------------- | ---------------------------------------------- | ---------- |
| [Hồ sơ doanh nghiệp](ho-so-doanh-nghiep.md)       | `/organization/profile`  | organization:read   | ORG-3.1-01, ORG-3.1-02, ORG-3.1-04, LINK-07    | Đã nối API |
| [Cấu hình doanh nghiệp](cau-hinh-doanh-nghiep.md) | `/organization/settings` | organization:read   | ORG-3.1-03                                     | Đã nối API |
| [Gói và thanh toán](goi-va-thanh-toan.md)         | `/organization/billing`  | billing:read        | ORG-3.4-01, ORG-3.4-02, ORG-3.4-03, ORG-3.4-04 | Đã nối API |
| [Thông tin tài khoản](thong-tin-tai-khoan.md)     | `/account/profile`       | đã đăng nhập        | SYS-4.1-07                                     | Trang chờ  |

## Quản trị hệ thống

| Màn và đặc tả                                        | Route                                                        | Tác nhân hoặc quyền      | Yêu cầu liên quan                           | Hiện trạng    |
| ---------------------------------------------------- | ------------------------------------------------------------ | ------------------------ | ------------------------------------------- | ------------- |
| [Tổng quan hệ thống](tong-quan-he-thong.md)          | `/admin`                                                     | system.overview:read     | SYS-4.3-01                                  | Trang chờ     |
| [Tổ chức](to-chuc.md)                                | `/admin/organizations`                                       | system.organization:read | SYS-4.3-02, ORG-3.1-02, LINK-07             | Đã nối API    |
| [Chi tiết tổ chức](chi-tiet-to-chuc.md)              | `/admin/organizations/[id]`                                  | system.organization:read | SYS-4.3-02, ORG-3.1-02, ORG-3.4-04, LINK-07 | Đã nối API    |
| [Duyệt tour](duyet-tour.md)                          | `/admin/tours`                                               | system.tour:review       | TRV-1.2-03                                  | Đã nối API    |
| [Cẩm nang du lịch](cam-nang.md)                      | `/admin/guides`, `/admin/guides/new`, `/admin/guides/[slug]` | system.guide:manage      | TRV-1.1-03                                  | Đã nối API    |
| [Tài khoản](tai-khoan-he-thong.md)                   | `/admin/accounts`                                            | system.account:read      | SYS-4.3-03                                  | Trang chờ     |
| [Chi tiết tài khoản hệ thống](chi-tiet-tai-khoan.md) | `/admin/accounts/[id]`                                       | system.account:read      | SYS-4.3-03                                  | Chưa có route |
| [Sự kiện toàn hệ thống](su-kien-he-thong.md)         | `/admin/events`                                              | system.event:read        | SYS-4.3-03                                  | Trang chờ     |
| [Nhật ký hoạt động](nhat-ky.md)                      | `/admin/audit-log`                                           | system.audit:read        | SYS-4.3-04                                  | Trang chờ     |
| [Cài đặt hệ thống](cai-dat-he-thong.md)              | `/admin/settings`                                            | system.setting:manage    | SYS-4.3-05                                  | Trang chờ     |

## Route gộp và endpoint

- `/hr` chuyển theo locale đến [Nhân viên](nhan-vien.md). Ba trang nhân sự dùng chung layout.
- `/[...rest]` gọi `notFound()`. Hai boundary lỗi theo locale và ở gốc được mô tả trong [Lỗi khi hiển thị](loi-hien-thi.md).
- `/api/bff/[...path]` chuyển lời gọi của trình duyệt đến backend sau khi kiểm tra quyền, xem [ADR 0009](../decisions/0009-backend-through-bff.md).
- `/api/auth/[...nextauth]` chuyển GET/POST đến next-auth v4. Đây là endpoint kỹ thuật ngoài cây trang và ngoài matcher của proxy.
- Gửi email khôi phục và đặt lại thành công thay nội dung tại chỗ. Mỗi trạng thái nằm trong tài liệu của form tương ứng.

## Component dùng chung → màn đang sử dụng

| Component                                          | Màn cần kiểm tra khi sửa                                                                                                                     |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppShell`, `Sidebar`, `Topbar`, `useShellSummary` | Mọi trang trong `(app)`. Xem [Khung ứng dụng](khung-ung-dung.md).                                                                            |
| `PlaceholderPage`                                  | Các dòng Trang chờ trong bảng trên.                                                                                                          |
| `PageHeader`, `Panel`, `EmptyState`, `QueryState`  | Mọi màn đã nối API.                                                                                                                          |
| `FormDialog`, `useFormSubmit`                      | Mọi hộp thoại thêm, sửa: điểm dừng, giai đoạn, việc, người tham gia, lời nhắc, ngày khởi hành, nhân viên, lịch, cấu hình, giấy tờ, đối soát. |
| `ReasonDialog`                                     | Huỷ đặt chỗ, từ chối đơn từ, từ chối hồ sơ doanh nghiệp.                                                                                     |
| `ImportDialog`                                     | Người tham gia, tạo sự kiện, nhân viên.                                                                                                      |
| `DataTable`, `useListUrlState`, `useKeywordFilter` | Sự kiện, người tham gia, tour, nhân viên.                                                                                                    |
| `StatusBadge`, nhóm `enums` trong file ngôn ngữ    | Mọi màn có trạng thái.                                                                                                                       |
| `ConfirmDialog`                                    | Gửi vé, huỷ ngày khởi hành, duyệt tour, xác minh doanh nghiệp, xoá lịch.                                                                     |
| `Stepper`, `ActionBar`                             | Tạo sự kiện, đăng và sửa tour.                                                                                                               |
| `CoverImage`, `OrgLogo`                            | Tour, cẩm nang, hồ sơ doanh nghiệp, chi tiết tổ chức.                                                                                        |
| `QrCode`                                           | Vé của người tham gia, thanh toán.                                                                                                           |
| `TextField`, `FieldGroup`, `Button`, `Callout`     | Mọi form, gồm bốn màn mật khẩu.                                                                                                              |
| `AuthLayout`                                       | Đăng nhập, quên mật khẩu, đặt lại mật khẩu.                                                                                                  |
| `LinkTabs`                                         | Nhân sự qua `HrLayout`, chi tiết sự kiện.                                                                                                    |
| `StatusPage`                                       | Thiếu quyền, 404 và lỗi render theo locale.                                                                                                  |

## Đối chiếu với prototype

Cột component là dự kiến lúc dựng base. Màn đã xong xem đặc tả riêng.

### Khu vực làm việc (doanh nghiệp, cá nhân)

| Prototype                                  | Route                               | Quyền               | Component dự kiến                                                              | Trạng thái     |
| ------------------------------------------ | ----------------------------------- | ------------------- | ------------------------------------------------------------------------------ | -------------- |
| `#dang-nhap`                               | `/login`                            | khách               | `AuthLayout`, `TextField`                                                      | Xong (khác, 1) |
| `#tong-quan`                               | `/`                                 | `overview:read`     | `StatGroup`, `Panel accent`, `RouteProgress`, `PageColumns`, `ItemList`        | Xong           |
| `#chuong-trinh`                            | `/events`                           | `event:read`        | `Toolbar`, `SearchInput`, `SegmentedControl`, `DataTable`, `ProgressBar`       | Xong           |
| `#tao-chuong-trinh`                        | `/events/new`                       | `event:create`      | `Stepper`, `OptionCards`, `PickCards`, `FileDropzone`, `ActionBar`             | Xong           |
| `#chuong-trinh/<mã>/tong-quan`             | `/events/[code]`                    | `event:read`        | `PageHeader`, `LinkTabs`, `RouteProgress`, `StatGroup`, `DescriptionList`      | Xong           |
| `#chuong-trinh/<mã>/lich-trinh`            | `/events/[code]/itinerary`          | `event:read`        | `Itinerary`, `ProgressBar`                                                     | Xong           |
| `#chuong-trinh/<mã>/diem-danh/<điểm>`      | `/events/[code]/itinerary/[stopId]` | `checkin:update`    | `QrCode`, `SegmentedControl`, `PhoneLink`, `LoadMore`                          | Xong           |
| `#chuong-trinh/<mã>/nguoi-tham-gia`        | `/events/[code]/participants`       | `event:read`        | `DataTable`, `FileDropzone`, `Dialog`                                          | Xong           |
| `#chuong-trinh/<mã>/giai-doan`             | `/events/[code]/phases`             | `event:read`        | `StackedBar`, `Panel`, `Person`                                                | Xong           |
| `#chuong-trinh/<mã>/thong-bao`             | `/events/[code]/notifications`      | `notification:read` | `ItemList`, `Dialog`, `OptionCards`                                            | Xong           |
| menu Điểm danh (mở điểm dừng đang diễn ra) | `/check-in`                         | `checkin:update`    | `OptionCards`, hoặc chuyển thẳng tới điểm dừng đang diễn ra                    | Xong           |
| `#thong-bao`                               | `/notifications`                    | `notification:read` | `ChipGroup`, `ItemList`, `LoadMore`                                            | Xong           |
| `#thong-ke`                                | `/stats`                            | `stats:read`        | `StatGroup`, `StackedBar`, `DataTable`, biểu đồ cột (2)                        | Xong           |
| `#nhan-vien`                               | `/hr/staff`                         | `staff:read`        | `Toolbar`, `DataTable`, `Person`, `PhoneLink`                                  | Xong           |
| `#nhan-vien/<mã>`                          | `/hr/staff/[id]`                    | `staff:read`        | `PageHeader`, `Breadcrumb`, `DescriptionList`                                  | Xong           |
| `#cham-cong`, `/bang-cong`, `/don-tu`      | `/hr/attendance`                    | `attendance:read`   | `StatGroup`, `SegmentedControl`, `DataTable`, ô bảng công (2), `ConfirmDialog` | Xong           |
| `#lich-phan-cong`                          | `/hr/schedule`                      | `schedule:read`     | `Toolbar`, `Table`, `PickCards`                                                | Xong           |
| `#ho-so`, `/giay-to`, `/han-muc`           | `/organization/profile`             | `organization:read` | `OrgLogo`, `LinkTabs`, `FileDropzone`, `ProgressBar`, `Callout`                | Xong           |
| `#cau-hinh/<danh mục>`                     | `/organization/settings`            | `organization:read` | `LinkTabs`, `ItemList`, `Dialog`                                               | Xong           |
| ô tìm trên thanh đầu trang                 | `/search?q=`                        | `event:read`        | `Panel`, `ItemList`, `EmptyState`                                              | Xong           |
| menu tài khoản                             | `/account/profile`                  | đã đăng nhập        | `Panel`, `TextField`                                                           | Chờ            |
| không có trong prototype                   | `/account/change-password`          | đã đăng nhập        | `Panel`, `TextField`                                                           | Xong           |

### Quản trị hệ thống (`/admin`)

| Prototype                  | Route                       | Quyền                      | Component dự kiến                                     | Trạng thái    |
| -------------------------- | --------------------------- | -------------------------- | ----------------------------------------------------- | ------------- |
| `#quan-tri`                | `/admin`                    | `system.overview:read`     | `StatGroup`, `ItemList`, biểu đồ cột (2)              | Chờ           |
| `#quan-tri/to-chuc`        | `/admin/organizations`      | `system.organization:read` | `Toolbar`, `SegmentedControl`, `DataTable`, `OrgLogo` | Xong          |
| `#quan-tri/to-chuc/<mã>`   | `/admin/organizations/[id]` | `system.organization:read` | `PageHeader`, `DescriptionList`, `ConfirmDialog`      | Xong          |
| `#quan-tri/tai-khoan`      | `/admin/accounts`           | `system.account:read`      | `Toolbar`, `DataTable`, `Person`                      | Chờ           |
| `#quan-tri/tai-khoan/<mã>` | `/admin/accounts/[id]`      | `system.account:read`      | `PageHeader`, `DescriptionList`, `ConfirmDialog`      | Chưa có route |
| `#quan-tri/chuong-trinh`   | `/admin/events`             | `system.event:read`        | `Toolbar`, `DataTable`                                | Chờ           |
| `#quan-tri/nhat-ky`        | `/admin/audit-log`          | `system.audit:read`        | `Toolbar`, `ItemList`, `LoadMore`                     | Chờ           |
| cài đặt hệ thống           | `/admin/settings`           | `system.setting:manage`    | `Panel`, `NumberField`, `ActionBar`                   | Chờ           |

Các quyền ở dòng chưa có route là dự kiến. Khi bổ sung trang hoặc thao tác cần quyền riêng, kiểm tra ở server. `<Can>` điều khiển hiển thị phía client.

### Ghi chú

1. Quản trị dùng số điện thoại và OTP 6 chữ số qua SMS. Các thao tác phục hồi mật khẩu chỉ có trong chế độ mẫu.
2. Chưa tách thành component dùng chung vì mới một hoặc hai màn cần: biểu đồ cột, ô bảng công theo ngày, ô nhập OTP. Làm trong feature, chuyển xuống `src/shared/ui` khi có nơi thứ hai dùng thật.

Chưa đưa vào base: đổi tài khoản đang dùng, nâng cấp tài khoản cá nhân lên doanh nghiệp và thẻ hạn mức của tài khoản cá nhân trên menu. Ba phần này phụ thuộc quy tắc nghiệp vụ chưa có đặc tả.
