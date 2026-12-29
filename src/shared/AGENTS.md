# src/shared: phần dùng chung

Chỉ import `src/shared`, `src/locales` và `src/mock-data` (riêng `auth/` và `api/identity.server.ts`). Không chứa nghiệp vụ của một feature cụ thể; chỉ chuyển code xuống đây khi ít nhất hai nơi cần.

| Thư mục         | Nội dung                                                                                                                                                                         |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ui/`           | Component giao diện, `form/` field dùng chung, `data-table/`, `feedback/`                                                                                                        |
| `hooks/`        | `useListUrlState`, `useKeywordFilter`, `useAction`, `useFormSubmit`, `useEnumLabel`, `useNow`, `useUnsavedChanges`, `useDebouncedValue`, `useApiErrorMessage`, `useActiveInView` |
| `utils/`        | `cn`, `format` (ngày, tiền, chữ viết tắt tên, che dữ liệu cá nhân, tìm không dấu), `validation` (rule Zod đã dịch), `xlsx` (đọc, ghi Excel), `runBatch`                          |
| `config/`       | `env.server.ts` (biến môi trường), `csp.ts`, `site.ts` (tên app), `session-cookie.ts`, `ui-cookies.ts`                                                                           |
| `i18n/`         | routing ngôn ngữ, `Link`/`useRouter`/`redirect` giữ locale                                                                                                                       |
| `data/`         | Hook đọc dữ liệu nhiều màn cùng dùng: sự kiện, tour, công ty, nhân viên                                                                                                          |
| `shell/`        | Dữ liệu cho khung trang (số đếm, hoạt động)                                                                                                                                      |
| `providers/`    | Provider gốc: phiên, query client, tooltip, toast                                                                                                                                |
| `api/`, `auth/` | Xem `AGENTS.md` trong từng thư mục                                                                                                                                               |

- File `*.server.ts` có `import "server-only"`; chỉ import chúng từ Server Component, route handler hoặc file server khác.
- Biến môi trường mới: thêm vào schema trong `config/env.server.ts` và `.env.example`. Client cần thì truyền giá trị công khai từ server qua props.
- Hook dùng React Compiler lint: không đọc `ref.current` khi render, không `setState` đồng bộ trong `useEffect` (dùng `useEffectEvent` hoặc tính lại khi render).

## Chọn component

Tìm trong bảng trước khi tự viết class cho một khối giao diện. Xem tất cả ở `/ui-kit` khi chạy `pnpm dev`. Thêm component vào `ui/` thì thêm mẫu vào `src/features/ui-kit` và một dòng ở đây.

| Cần                                     | Dùng                                                                                             |
| --------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Bố cục trang**                        |                                                                                                  |
| Tiêu đề, đường dẫn, nút của trang       | `PageHeader` (`breadcrumb`, `media`, `badges`, `actions`)                                        |
| Nội dung chính và cột phụ               | `PageColumns` (`aside`, `stickyAside`)                                                           |
| Khối trắng có viền                      | `Panel` + `PanelHeader`, `PanelBody`, `PanelFooter`; `accent` cho mục đang diễn ra               |
| Tab có URL riêng                        | `LinkTabs`                                                                                       |
| Hàng tìm kiếm, lọc, nút                 | `Toolbar`, `ToolbarActions`, `SearchInput`                                                       |
| **Lọc và chọn**                         |                                                                                                  |
| Chọn một trong ít trạng thái, có số đếm | `SegmentedControl`                                                                               |
| Nhiều bộ lọc, tự xuống dòng             | `Chip`, `ChipGroup`                                                                              |
| Chọn một, chọn nhiều thẻ có mô tả       | `OptionCards`, `PickCards`                                                                       |
| Danh sách chọn dài cần tìm              | `SearchableSelect`                                                                               |
| **Số liệu**                             |                                                                                                  |
| Hàng số liệu đầu trang                  | `StatGroup`                                                                                      |
| Tỷ lệ có mặt, hạn mức                   | `ProgressBar` (`tone` đổi khi sắp hết)                                                           |
| Cơ cấu xong, đang làm, cần làm          | `StackedBar`                                                                                     |
| **Danh sách và chi tiết**               |                                                                                                  |
| Bảng phân trang, sắp xếp phía server    | `DataTable` (`rowHref` khi bấm cả hàng)                                                          |
| Danh sách việc, thông báo, hoạt động    | `ItemList`, `ItemRow`, `ToneIcon`                                                                |
| Danh sách nối thêm                      | `LoadMore`                                                                                       |
| Cặp nhãn và giá trị                     | `DescriptionList`                                                                                |
| Người, tổ chức                          | `Person`, `InitialsAvatar`, `OrgLogo`                                                            |
| Số điện thoại gọi được                  | `PhoneLink` (che số, `reveal` khi được phép xem)                                                 |
| Trạng thái                              | `Badge` (`live`, `neutral`, `draft`, `warning`, `destructive`, `info`)                           |
| Trạng thái của bản ghi từ backend       | `StatusBadge` (`name` là nhóm trong `enums`)                                                     |
| Ảnh tour, bài viết                      | `CoverImage` (có khung khi thiếu ảnh); ảnh tour qua `tourImageSrc`                               |
| **Sự kiện**                             |                                                                                                  |
| Sự kiện đang diễn ra, còn mấy ngày      | `EventTimingBadge`                                                                               |
| Tuyến điểm dừng theo chiều ngang        | `RouteProgress`                                                                                  |
| Lịch trình theo ngày, chiều dọc         | `Itinerary`                                                                                      |
| Mã QR điểm danh                         | `QrCode`                                                                                         |
| **Biểu mẫu**                            |                                                                                                  |
| Field gắn React Hook Form               | `TextField`, `NumberField`, `TextareaField`, `SelectField`, `SearchSelectField`, `CheckboxField` |
| Tạo theo nhiều bước                     | `Stepper`                                                                                        |
| Thanh nút dính đáy                      | `ActionBar`                                                                                      |
| Tải file lên                            | `FileDropzone`; kiểm tra lại loại và cỡ file ở backend                                           |
| **Phản hồi**                            |                                                                                                  |
| Lưu ý trong trang                       | `Callout` (`tint`, `info`, `warning`, `destructive`)                                             |
| Hỏi lại trước thao tác khó hoàn tác     | `ConfirmDialog` (`destructive`)                                                                  |
| Biểu mẫu ngắn trong hộp thoại           | `FormDialog` cùng `useFormSubmit`                                                                |
| Hỏi lý do khi từ chối, huỷ              | `ReasonDialog`                                                                                   |
| Nhập Excel có kiểm tra từng dòng        | `ImportDialog`                                                                                   |
| Hộp thoại khác                          | `Dialog` + `DialogBody` (`size`: `sm`, `default`, `wide`)                                        |
| Báo màn đang hiện dữ liệu mẫu           | `SampleDataNotice` (`@/shared/data/sample-data-notice`), `path` là đường dẫn truyền cho `api`    |
| Một truy vấn: đang tải, lỗi, dữ liệu    | `QueryState`                                                                                     |
| Đang tải, rỗng, lỗi                     | `LoadingState`, `EmptyState` (`icon`, `boxed`), `ErrorState`, `Skeleton`                         |
| Báo kết quả thao tác                    | `toast` từ `sonner`                                                                              |

- Cỡ nút: `default` cho trang, `sm` trong bảng và đầu khối, `xs` trong hàng dày, `lg` cho đăng nhập.
- Component nền từ shadcn/ui giữ nguyên API. Sau `pnpm dlx shadcn@latest add <name>`, đổi import `cn` sang `@/shared/utils/cn` và gỡ gói `cn` nếu CLI tự cài.
- Viền focus đặt chung trong `globals.css`, không thêm `focus-visible:outline-*` vào từng component.
