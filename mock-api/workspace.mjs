/**
 * Endpoints the 21/12/2026 prototype needs and the real backend does not have
 * yet: the company's own tours, its bookings, private tour quotes, and turning
 * a departure or a quote into a group (event). They are proposals, listed in
 * docs/api/backend-contract.md, and exist only in this stand-in.
 */
import { fail, find, need, newId, now, oneOf, pick } from "./http.mjs";

const DAY = 86_400_000;
const ZONE = 7 * 3_600_000;
const HO = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Vũ", "Đặng", "Bùi", "Đỗ", "Ngô", "Dương", "Phan"];
const DEM = ["Văn", "Thị", "Minh", "Thu", "Đức", "Ngọc", "Gia", "Hoài", "Quang", "Thanh", "Bảo"];
const TEN = ["An", "Bình", "Châu", "Dũng", "Giang", "Hà", "Hải", "Hạnh", "Hiếu", "Hoa", "Huy", "Lan", "Linh", "Minh"];
const CANCEL_POLICY = [
  "Huỷ trước 7 ngày: hoàn 100% tiền cọc.",
  "Huỷ từ 3 đến 6 ngày trước ngày đi: hoàn 50%.",
  "Huỷ trong vòng 2 ngày: không hoàn tiền.",
  "Đổi ngày đi miễn phí một lần nếu báo trước 5 ngày.",
].join("\n");
const CLOSED = ["CANCELLED", "EXPIRED"];

function random(seed) {
  let state = seed;
  return () => (state = (state * 1103515245 + 12345) % 2147483648) / 2147483648;
}

const localDate = (offset = 0) => new Date(Date.now() + ZONE + offset * DAY).toISOString().slice(0, 10);
const at = (offset, time) => new Date(`${localDate(offset)}T${time}:00+07:00`).toISOString();
const addDays = (date, days) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
const daysFromToday = (date) =>
  Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${localDate()}T00:00:00Z`)) / DAY);
const days = (list) =>
  list.map(([title, stops], index) => ({
    dayNo: index + 1,
    title,
    stops: stops.map(([atTime, stop], sortOrder) => ({ atTime, title: stop, sortOrder })),
  }));
const inclusions = (included, excluded) => [
  ...included.map((content, sortOrder) => ({ kind: "INCLUDED", content, sortOrder })),
  ...excluded.map((content, index) => ({ kind: "EXCLUDED", content, sortOrder: included.length + index })),
];

/** Adds the company's drafts, sale modes, three months of bookings and the quote requests. */
export function extendSeed(db) {
  const next = random(2611);
  const any = (list) => list[Math.floor(next() * list.length)];
  const destination = (slug, name, region) => {
    const found = db.destinations.find((item) => item.slug === slug);
    if (found) return found;
    const row = { id: newId(), slug, name, region, province: name, intro: null, coverUrl: null, status: "PUBLISHED" };
    db.destinations.push({ ...row, sortOrder: db.destinations.length });
    return row;
  };
  const place = (item) => ({ id: item.id, slug: item.slug, name: item.name, primary: true });
  const category = (name) => db.tourCategories.find((item) => item.name === name)?.name ?? null;

  const [halong, sapa, city] = db.tours.filter((tour) => tour.companyId === 1);
  Object.assign(halong, {
    ...{ code: "XT-HL3N", saleMode: "JOIN", minGroupSize: null, referencePrice: null, updatedAt: at(-3, "09:00") },
    summary: "Ngủ đêm trên vịnh, chèo kayak hang Luồn, tắm biển Ti Tốp.",
  });
  Object.assign(sapa, {
    ...{ code: "XT-SP3N", saleMode: "BOTH", minGroupSize: 10, referencePrice: 3_900_000, updatedAt: at(-9, "14:00") },
    summary: "Cáp treo Fansipan, bản Cát Cát, chợ phiên Bắc Hà.",
  });
  Object.assign(city, {
    ...{ code: "XT-HN1N", saleMode: "JOIN", minGroupSize: null, referencePrice: null, updatedAt: at(-1, "16:30") },
    summary: "Lăng Bác, Văn Miếu, phố cổ trong một ngày, hợp với đoàn học sinh.",
  });

  const tour = (data) => {
    const row = {
      ...{ id: newId(), companyId: 1, departFrom: "Hà Nội", images: [], cancelPolicy: CANCEL_POLICY },
      ...{ minGroupSize: null, referencePrice: null, transport: "Xe 29 chỗ" },
      ...data,
    };
    db.tours.push(row);
    return row;
  };
  const ninhBinh = tour({
    ...{ slug: "ninh-binh-trang-an-1n", code: "XT-NB1N", title: "Ninh Bình 1 ngày – Tràng An, Hang Múa" },
    ...{ durationDays: 1, durationNights: 0, categoryName: category("Văn hoá – lịch sử"), status: "PUBLISHED" },
    ...{ saleMode: "BOTH", minGroupSize: 15, referencePrice: 990_000, updatedAt: at(-1, "10:00") },
    summary: "Đi thuyền Tràng An, leo 500 bậc Hang Múa, ăn trưa đặc sản dê núi.",
    destinations: [place(destination("ninh-binh", "Ninh Bình", "Miền Bắc"))],
    itinerary: days([
      [
        "Hà Nội – Ninh Bình – Hà Nội",
        [
          ["07:00", "Đón khách"],
          ["09:30", "Thuyền Tràng An"],
          ["12:30", "Ăn trưa"],
          ["14:30", "Hang Múa"],
          ["18:30", "Về Hà Nội"],
        ],
      ],
    ]),
    inclusions: inclusions(["Xe đưa đón", "Vé thuyền, vé Hang Múa", "Bữa trưa"], ["Đồ uống"]),
  });
  const teamBuilding = tour({
    ...{
      slug: "team-building-tuan-chau-2n1d",
      code: "XT-TB2N",
      title: "Team building Tuần Châu 2 ngày 1 đêm – gala dinner bên biển",
    },
    ...{ durationDays: 2, durationNights: 1, categoryName: category("Nghỉ dưỡng"), status: "PUBLISHED" },
    ...{ saleMode: "PRIVATE", minGroupSize: 20, referencePrice: 2_500_000, updatedAt: at(-5, "11:00") },
    ...{ transport: "Xe 45 chỗ đời mới" },
    summary: "Trò chơi team building trên bãi biển, gala dinner có MC và ban nhạc. Chỉ nhận đoàn riêng từ 20 khách.",
    destinations: [place(destination("ha-long", "Hạ Long", "Miền Bắc"))],
    itinerary: days([
      [
        "Hà Nội – Tuần Châu",
        [
          ["07:00", "Đón đoàn tại công ty"],
          ["11:30", "Nhận phòng resort"],
          ["14:30", "Team building trên bãi biển"],
          ["18:30", "Gala dinner"],
        ],
      ],
      [
        "Vịnh Hạ Long – Hà Nội",
        [
          ["08:00", "Du thuyền vịnh 4 tiếng"],
          ["12:30", "Ăn trưa hải sản"],
          ["17:30", "Về đến Hà Nội"],
        ],
      ],
    ]),
    inclusions: inclusions(
      ["Xe đưa đón khứ hồi", "1 đêm resort 4 sao", "Gala dinner, MC, âm thanh ánh sáng", "Bảo hiểm du lịch"],
      ["Đồ uống trong gala", "Phụ thu phòng đơn"],
    ),
  });
  tour({
    ...{ slug: "ha-giang-4n3d", code: "XT-HG4N", title: "Hà Giang 4 ngày – cung đường Hạnh Phúc" },
    ...{ durationDays: 4, durationNights: 3, categoryName: category("Khám phá – mạo hiểm"), status: "DRAFT" },
    ...{ saleMode: "JOIN", updatedAt: at(-2, "15:20"), summary: null, transport: "Xe 16 chỗ", cancelPolicy: null },
    destinations: [place(destination("ha-giang", "Hà Giang", "Miền Bắc"))],
    itinerary: days([["Hà Nội – Hà Giang", [["06:00", "Khởi hành"]]]]),
    inclusions: [],
  });
  tour({
    ...{ slug: "con-dao-3n2d", code: "XT-CD3N", title: "Côn Đảo 3 ngày 2 đêm – nghỉ dưỡng và tâm linh" },
    ...{ durationDays: 3, durationNights: 2, categoryName: category("Nghỉ dưỡng"), status: "REJECTED" },
    ...{ saleMode: "JOIN", updatedAt: at(-4, "08:45"), departFrom: "TP. Hồ Chí Minh", transport: "Máy bay khứ hồi" },
    summary: "Nghĩa trang Hàng Dương, bãi Đầm Trầu, lặn ngắm san hô.",
    reviewNote: "Cần thêm ít nhất 3 ảnh và lịch trình chi tiết ngày 2.",
    destinations: [place(destination("con-dao", "Côn Đảo", "Miền Nam"))],
    itinerary: days([
      ["TP. HCM – Côn Đảo", [["06:00", "Bay ra Côn Đảo"]]],
      ["Biển đảo", []],
      ["Côn Đảo – TP. HCM", [["10:00", "Bay về"]]],
    ]),
    inclusions: inclusions(["Vé máy bay", "2 đêm resort"], ["Chi phí cá nhân"]),
  });
  const daLat = tour({
    ...{ slug: "da-lat-3n2d-da-quy", code: "XT-DL3N", title: "Đà Lạt 3 ngày – mùa hoa dã quỳ" },
    ...{ durationDays: 3, durationNights: 2, categoryName: category("Nghỉ dưỡng"), status: "HIDDEN" },
    ...{ saleMode: "JOIN", updatedAt: at(-22, "10:10"), departFrom: "TP. Hồ Chí Minh", transport: "Xe giường nằm" },
    summary: "Đồi chè Cầu Đất, hồ Tuyền Lâm, cung đường dã quỳ.",
    destinations: [place(destination("da-lat", "Đà Lạt", "Tây Nguyên"))],
    itinerary: days([
      ["TP. HCM – Đà Lạt", [["22:00", "Khởi hành đêm"]]],
      ["Đà Lạt", [["08:00", "Đồi chè Cầu Đất"]]],
      ["Đà Lạt – TP. HCM", [["13:00", "Về TP. HCM"]]],
    ]),
    inclusions: inclusions(["Xe giường nằm", "Khách sạn 3 sao"], []),
  });
  for (const item of db.tours.filter((row) => row.companyId !== 1)) {
    Object.assign(item, { code: null, saleMode: "JOIN", minGroupSize: null, referencePrice: null, updatedAt: null });
  }

  // Departures: every week for three months back, plus more ahead.
  const departure = (tourId, departDate, adultPrice, childPrice, capacity, status = "OPEN") => {
    const row = { id: newId(), tourId, departDate, adultPrice, childPrice, capacity, seatsHeld: 0, status };
    db.departures.push(row);
    return row;
  };
  const weekly = [
    [halong, -95, 3_190_000, 2_390_000, 30],
    [sapa, -90, 4_090_000, 3_190_000, 25],
    [daLat, -88, 2_890_000, 2_190_000, 20],
  ];
  for (const [item, start, adult, child, capacity] of weekly) {
    for (let offset = start; offset < 0; offset += 7) {
      if (item === daLat && offset > -45) break;
      departure(item.id, localDate(offset), adult, child, capacity);
    }
  }
  departure(ninhBinh.id, localDate(15), 1_290_000, 990_000, 16);
  departure(ninhBinh.id, localDate(29), 1_290_000, 990_000, 16);
  departure(sapa.id, localDate(48), 4_190_000, 3_290_000, 25, "CLOSED");

  // Bookings: each departure filled to a target, later states for older ones.
  const target = new Map(db.departures.map((item) => [item.id, item.seatsHeld]));
  db.bookings = [];
  let sequence = 100;
  const phone = () => `09${String(Math.floor(next() * 1e8)).padStart(8, "0")}`;
  const booking = (item, status, guests, createdAt, extra = {}) => {
    const adults = Math.max(1, Math.min(guests, 1 + Math.floor(next() * 4)));
    const children = next() < 0.25 && adults > 1 ? 1 : 0;
    const code = `UNU-${item.departDate.slice(2).replaceAll("-", "")}-0${(sequence += 1)}`;
    const row = {
      ...{ id: newId(), code, departureId: item.id, tourId: item.tourId, companyId: 1, userId: null },
      ...{ contactName: `${any(HO)} ${any(DEM)} ${any(TEN)}`, contactPhone: phone(), contactEmail: null },
      ...{ adults, children, adultPrice: item.adultPrice, childPrice: item.childPrice, status, createdAt },
      ...{ totalAmount: adults * item.adultPrice + children * item.childPrice, holdExpiresAt: null },
      ...{ confirmedAt: null, paidAt: null, ticketedAt: null, note: null, cancelReason: null },
      ...extra,
    };
    if (status !== "PENDING" && status !== "EXPIRED")
      row.confirmedAt = new Date(Date.parse(createdAt) + 2 * 3_600_000).toISOString();
    if (["PAID", "TICKETED"].includes(status))
      row.paidAt = new Date(Date.parse(createdAt) + 20 * 3_600_000).toISOString();
    if (status === "TICKETED") row.ticketedAt = new Date(Date.parse(createdAt) + 26 * 3_600_000).toISOString();
    if (status === "CONFIRMED") row.holdExpiresAt = new Date(Date.parse(row.confirmedAt) + DAY).toISOString();
    if (status === "CANCELLED")
      row.cancelReason = any(["Khách báo huỷ", "Khách đổi lịch", "Không liên lạc được khách"]);
    db.bookings.push(row);
    return adults + children;
  };
  const created = (item) => {
    const offset = daysFromToday(item.departDate) - 3 - Math.floor(next() * 24);
    const time = `${String(8 + Math.floor(next() * 13)).padStart(2, "0")}:${String(Math.floor(next() * 60)).padStart(2, "0")}`;
    // Holds for later departures came in over the last weeks, not all yesterday.
    const value = at(offset < 0 ? offset : -1 - Math.floor(next() * 28), time);
    return Date.parse(value) > Date.now() ? at(-1, time) : value;
  };
  const companyTours = new Set(db.tours.filter((item) => item.companyId === 1).map((item) => item.id));
  for (const item of db.departures.filter((row) => companyTours.has(row.tourId))) {
    const isPast = item.departDate < localDate();
    const event = db.events.find((row) => row.departureId === item.id);
    let left = target.get(item.id) || (isPast ? Math.floor(item.capacity * (0.45 + next() * 0.5)) : 0);
    if (!isPast && !target.get(item.id) && item.status === "OPEN") left = Math.floor(item.capacity * next() * 0.6);
    if (next() < 0.35) booking(item, "CANCELLED", 2, created(item));
    if (isPast && next() < 0.3) booking(item, "EXPIRED", 2, created(item));
    while (left > 0) {
      const roll = next();
      const status =
        isPast || event ? (event ? "TICKETED" : roll < 0.75 ? "TICKETED" : "PAID") : roll < 0.88 ? "PAID" : "CONFIRMED";
      const recent = new Date(Date.now() - (3 + next() * 18) * 3_600_000).toISOString();
      left -= booking(item, status, left, status === "CONFIRMED" ? recent : created(item));
    }
  }
  // Fresh requests waiting for a call, as on the morning of the prototype.
  const [, later, last] = db.departures.filter((row) => row.tourId === halong.id && row.departDate > localDate());
  booking(later, "PENDING", 2, new Date(Date.now() - 150 * 60_000).toISOString(), {
    ...{
      code: "UNU-A1B2C3",
      contactName: "Đỗ Thu Giang",
      contactPhone: "0900000301",
      contactEmail: "khach@example.com",
    },
    note: "Muốn phòng đôi gần nhau",
  });
  booking(last, "PENDING", 3, new Date(Date.now() - 40 * 60_000).toISOString());
  booking(later, "CONFIRMED", 4, new Date(Date.now() - 20 * 3_600_000).toISOString(), {
    ...{ code: "UNU-D4E5F6", contactName: "Ngô Quang Hiếu", contactPhone: "0900000302" },
  });
  recountSeats(db);

  // Private tour quote requests.
  const quote = (data) => ({
    ...{ id: newId(), companyId: 1, contactEmail: null, children: 0, flexDays: 0, needsVat: false, note: null },
    ...{ acceptedAt: null, depositedAt: null, doneAt: null, lostAt: null, lostReason: null, eventId: null },
    versions: [],
    ...data,
  });
  const version = (no, sentAt, pricing, adultPrice, childPrice, totalAmount, validUntil, departDate, note) => ({
    ...{ no, sentAt, pricing, adultPrice, childPrice, totalAmount, validUntil, departDate, note },
    depositPercent: 30,
  });
  db.quotes = [
    quote({
      ...{
        code: "YC-2611",
        tourId: teamBuilding.id,
        organization: "Công ty CP Phần mềm Lạc Việt",
        contactName: "Nguyễn Thu Hà",
      },
      ...{ contactPhone: "0912334556", contactEmail: "ha.nt@example.com", adults: 42, preferredDate: localDate(49) },
      ...{ flexDays: 7, pickup: "Toà Keangnam, Phạm Hùng, Nam Từ Liêm", budgetPerPerson: 2_800_000, needsVat: true },
      ...{ note: "Gala dinner cần MC và có trao giải cuối năm. 2 khách ăn chay. Xuất hoá đơn VAT cho công ty." },
      ...{ status: "NEW", createdAt: new Date(Date.now() - 3 * 3_600_000).toISOString() },
    }),
    quote({
      ...{
        code: "YC-2609",
        tourId: ninhBinh.id,
        organization: null,
        contactName: "Trần Minh Quân",
        contactPhone: "0904118220",
      },
      ...{ adults: 12, children: 4, preferredDate: localDate(36), pickup: "Phố cổ Hà Nội", budgetPerPerson: 1_100_000 },
      ...{ note: "Đi cả đại gia đình, có 2 cụ ngoài 75 tuổi. Cần xe đời mới, lịch trình đi chậm." },
      ...{ status: "NEW", createdAt: at(-1, "21:40") },
    }),
    quote({
      ...{
        code: "YC-2604",
        tourId: sapa.id,
        organization: "Hội cựu học sinh K45 Chu Văn An",
        contactName: "Lê Hoàng Nam",
      },
      ...{ contactPhone: "0988765120", contactEmail: "namlh@example.com", adults: 24, preferredDate: localDate(55) },
      ...{ flexDays: 3, pickup: "Trường THPT Chu Văn An, Thuỵ Khuê", budgetPerPerson: 4_000_000 },
      ...{ note: "Muốn khách sạn gần trung tâm, có phòng họp nhỏ cho buổi gặp mặt tối ngày 1." },
      ...{ status: "QUOTED", createdAt: at(-4, "14:20") },
      versions: [
        version(
          1,
          at(-3, "09:30"),
          "PER_PERSON",
          4_350_000,
          0,
          0,
          localDate(0),
          localDate(55),
          "Xe giường nằm riêng cho đoàn. Khách sạn 3 sao trung tâm, có phòng họp 30 chỗ tối ngày 1.",
        ),
        version(
          2,
          at(-2, "16:05"),
          "PER_PERSON",
          3_990_000,
          0,
          0,
          localDate(3),
          localDate(55),
          "Đổi sang khách sạn 3 sao view núi, bỏ bữa tối ngày 2 để đoàn ăn tự do ở chợ đêm.",
        ),
      ],
    }),
    quote({
      ...{
        code: "YC-2598",
        tourId: teamBuilding.id,
        organization: "Công ty TNHH Dược Hoà Bình",
        contactName: "Phạm Thị Lan",
      },
      ...{ contactPhone: "0913552908", contactEmail: "lan.pt@example.com", adults: 60, preferredDate: localDate(21) },
      ...{ pickup: "KCN Thăng Long, Đông Anh", budgetPerPerson: 2_600_000 },
      ...{ note: "Tiệc tất niên kết hợp team building. Cần thêm 1 xe 16 chỗ cho ban giám đốc." },
      ...{ status: "ACCEPTED", createdAt: at(-9, "10:10"), acceptedAt: at(-6, "15:30") },
      versions: [
        version(
          1,
          at(-8, "11:00"),
          "TOTAL",
          0,
          0,
          156_000_000,
          localDate(-1),
          localDate(21),
          "Trọn gói 60 khách: 2 xe 45 chỗ và 1 xe 16 chỗ riêng, gala dinner có trao giải.",
        ),
      ],
    }),
    quote({
      ...{ code: "YC-2590", tourId: sapa.id, organization: "CLB Hà Nội Trekking", contactName: "Đỗ Văn Thắng" },
      ...{ contactPhone: "0977304615", adults: 14, preferredDate: localDate(14), pickup: "Nhà văn hoá Cầu Giấy" },
      ...{ budgetPerPerson: 3_800_000, note: "Đoàn muốn leo Fansipan bằng đường Trạm Tôn thay vì đi cáp treo." },
      ...{
        status: "DEPOSITED",
        createdAt: at(-13, "19:45"),
        acceptedAt: at(-11, "08:40"),
        depositedAt: at(-10, "14:15"),
      },
      versions: [
        version(
          1,
          at(-12, "10:20"),
          "PER_PERSON",
          3_850_000,
          0,
          0,
          localDate(-9),
          localDate(14),
          "Leo Fansipan đường Trạm Tôn 2 ngày, có porter. Bỏ vé cáp treo, thêm 1 đêm lều trên núi.",
        ),
      ],
    }),
    quote({
      ...{
        code: "YC-2581",
        tourId: ninhBinh.id,
        organization: "Trường Tiểu học Nam Trung Yên",
        contactName: "Vũ Thị Mai",
      },
      ...{
        contactPhone: "0936021774",
        adults: 38,
        preferredDate: localDate(8),
        pickup: "Trường Tiểu học Nam Trung Yên",
      },
      ...{ budgetPerPerson: 900_000, needsVat: true, note: "Đoàn giáo viên, cần xuất hoá đơn cho trường." },
      ...{
        status: "DEPOSITED",
        createdAt: at(-19, "09:00"),
        acceptedAt: at(-17, "10:00"),
        depositedAt: at(-16, "09:20"),
      },
      versions: [
        version(
          1,
          at(-19, "16:30"),
          "PER_PERSON",
          950_000,
          0,
          0,
          localDate(-15),
          localDate(8),
          "Xe 45 chỗ riêng. Thêm bữa trưa đặc sản dê núi.",
        ),
      ],
    }),
    quote({
      ...{
        code: "YC-2575",
        tourId: sapa.id,
        organization: null,
        contactName: "Hoàng Đức Anh",
        contactPhone: "0965880431",
      },
      ...{
        adults: 8,
        children: 2,
        preferredDate: localDate(29),
        flexDays: 2,
        pickup: "Long Biên",
        budgetPerPerson: 3_000_000,
      },
      ...{
        status: "LOST",
        createdAt: at(-24, "20:10"),
        lostAt: at(-19, "11:00"),
        lostReason: "Giá cao hơn ngân sách của khách",
      },
      versions: [
        version(
          1,
          at(-23, "09:15"),
          "PER_PERSON",
          3_690_000,
          2_900_000,
          0,
          localDate(-20),
          localDate(29),
          "Đoàn dưới 10 khách nên dùng xe 16 chỗ.",
        ),
      ],
    }),
  ];
  const done = db.quotes.find((item) => item.code === "YC-2581");
  groupFromQuote(db, done);
  done.doneAt = at(-1, "17:10");
}

/** Seats held = guests of every booking that is still alive. */
function recountSeats(db) {
  for (const item of db.departures) {
    const alive = db.bookings.filter((row) => row.departureId === item.id && !CLOSED.includes(row.status));
    if (alive.length || db.bookings.some((row) => row.departureId === item.id)) {
      item.seatsHeld = alive.reduce((sum, row) => sum + row.adults + row.children, 0);
    }
  }
}

/** A group (event) with the tour's programme as its stops, starting on `date`. */
function createGroup(db, tour, { code, name, date, departureId = null, meetingPoint = null, contactName = null }) {
  const startAt = new Date(`${date}T${tour.itinerary[0]?.stops[0]?.atTime ?? "07:00"}:00+07:00`).toISOString();
  const endAt = new Date(`${addDays(date, (tour.durationDays ?? 1) - 1)}T18:00:00+07:00`).toISOString();
  const event = {
    ...{ id: newId(), code, name, kind: "TOUR", status: "DRAFT", companyId: tour.companyId, ownerUserId: 2 },
    ...{ departureId, startAt, endAt, meetingPoint, contactName, contactPhone: null },
  };
  db.events.push(event);
  tour.itinerary.forEach((day, index) =>
    day.stops.forEach((stop) => {
      const time = new Date(`${addDays(date, index)}T${stop.atTime}:00+07:00`).toISOString();
      db.stops.push({
        ...{ id: newId(), eventId: event.id, sortOrder: db.stops.filter((row) => row.eventId === event.id).length + 1 },
        ...{ name: stop.title, address: null, latitude: null, longitude: null, requiresCheckin: true },
        ...{ gatherAt: time, startAt: time, endAt: null },
      });
    }),
  );
  return event;
}

function groupFromDeparture(db, departure) {
  const existing = db.events.find((row) => row.departureId === departure.id);
  if (existing) return existing;
  const tour = find(db.tours, departure.tourId, "Tour");
  const ddmm = departure.departDate.slice(8, 10) + departure.departDate.slice(5, 7);
  return createGroup(db, tour, {
    ...{
      code: `${tour.code ?? `T${tour.id}`}-${ddmm}`,
      name: `${tour.title.split(" – ")[0]} – ${ddmm.slice(0, 2)}/${ddmm.slice(2)}`,
    },
    ...{ date: departure.departDate, departureId: departure.id },
  });
}

function groupFromQuote(db, quote) {
  const tour = find(db.tours, quote.tourId, "Tour");
  const latest = quote.versions.at(-1);
  const date = latest?.departDate ?? quote.preferredDate;
  const who = quote.organization ?? `Nhóm ${quote.contactName}`;
  const event = createGroup(db, tour, {
    ...{
      code: `${tour.code ?? `T${tour.id}`}-R${date.slice(8, 10)}${date.slice(5, 7)}`,
      name: `${tour.title.split(" – ")[0]} – ${who}`,
    },
    ...{ date, meetingPoint: quote.pickup, contactName: quote.contactName },
  });
  Object.assign(quote, { status: "DONE", doneAt: now(), eventId: event.id });
  return event;
}

export function workspaceRoutes(db) {
  const eventCode = (id) => db.events.find((row) => row.id === id)?.code ?? null;
  const own = (rows, company) => rows.filter((row) => row.companyId === Number(company));
  const ownTour = (id, company) => {
    const tour = find(db.tours, id, "Tour");
    if (tour.companyId !== Number(company)) fail(404, "Tour not found");
    return tour;
  };
  const companyTour = (tour) => {
    const open = db.departures.filter(
      (row) => row.tourId === tour.id && row.status === "OPEN" && row.departDate >= localDate(),
    );
    return {
      ...pick(tour, "id", "slug", "code", "title", "durationDays", "durationNights", "departFrom", "categoryName"),
      ...pick(tour, "companyId", "status", "saleMode", "minGroupSize", "referencePrice", "summary", "updatedAt"),
      ...pick(tour, "transport", "reviewNote", "pickup", "description"),
      destinationNames: (tour.destinations ?? []).map((item) => item.name),
      imageCount: tour.images?.length ?? 0,
      coverImage: tour.images?.[0]?.url ?? null,
      priceFrom: open.length ? Math.min(...open.map((item) => item.adultPrice ?? 0)) : null,
      nextDeparture: open.map((item) => item.departDate).sort()[0] ?? null,
    };
  };
  const companyBooking = (booking) => {
    const departure = db.departures.find((row) => row.id === booking.departureId);
    const tour = db.tours.find((row) => row.id === booking.tourId);
    const event = db.events.find((row) => departure && row.departureId === departure.id);
    return {
      ...booking,
      ...{ departDate: departure?.departDate ?? null, tourTitle: tour?.title ?? null, tourCode: tour?.code ?? null },
      ...{ tourSlug: tour?.slug ?? null, eventCode: booking.status === "TICKETED" ? (event?.code ?? null) : null },
    };
  };
  const quoteView = (quote) => {
    const tour = db.tours.find((row) => row.id === quote.tourId);
    return {
      ...quote,
      ...{ tourTitle: tour?.title ?? null, tourCode: tour?.code ?? null, tourSlug: tour?.slug ?? null },
      eventCode: quote.eventId ? eventCode(quote.eventId) : null,
    };
  };
  const ownQuote = (id, company) => {
    const quote = find(db.quotes, id, "Quote request");
    if (quote.companyId !== Number(company)) fail(404, "Quote request not found");
    return quote;
  };

  return {
    "GET tours/companies/:company": ({ company }) => own(db.tours, company).map(companyTour),
    "GET tours/companies/:company/:slug": ({ company, slug }) => {
      const tour = own(db.tours, company).find((row) => row.slug === slug) ?? fail(404, "Tour not found");
      return {
        tour: companyTour(tour),
        ...pick(tour, "transport", "cancelPolicy", "destinations", "images", "itinerary", "inclusions"),
        departures: db.departures
          .filter((row) => row.tourId === tour.id)
          .map((row) => ({
            ...pick(row, "id", "adultPrice", "childPrice", "capacity", "seatsHeld", "status"),
            date: row.departDate,
          })),
      };
    },
    "PATCH tours/:id/companies/:company/visibility": ({ id, company, body }) => {
      const tour = ownTour(id, company);
      if (!["PUBLISHED", "HIDDEN"].includes(tour.status)) fail(422, "Only published tours can be hidden");
      tour.status = body.hidden ? "HIDDEN" : "PUBLISHED";
      tour.updatedAt = now();
      return companyTour(tour);
    },
    "POST tours/:id/companies/:company/departures/:departure/event": ({ id, company, departure }) => {
      ownTour(id, company);
      const row = find(db.departures, departure, "Departure");
      if (row.departDate < localDate()) fail(422, "Departure is in the past");
      const event = groupFromDeparture(db, row);
      return { ...row, eventCode: event.code };
    },

    "GET bookings/companies/:company": ({ company }) => own(db.bookings, company).map(companyBooking),
    "POST bookings/:code/ticket": ({ code }) => {
      const booking = db.bookings.find((row) => row.code === code) ?? fail(404, "Booking not found");
      if (booking.status !== "PAID") fail(422, "Only paid bookings can join a group");
      const departure = find(db.departures, booking.departureId, "Departure");
      const event = groupFromDeparture(db, departure);
      for (let index = 0; index < booking.adults + booking.children; index += 1) {
        const id = newId();
        db.participants.push({
          ...{ id, eventId: event.id, ticketCode: `VE${id}`, ticketStatus: "SENT", ticketSentAt: now() },
          ...{ fullName: index ? `${booking.contactName} (khách ${index + 1})` : booking.contactName },
          ...{ phone: index ? null : booking.contactPhone, email: null, idNumber: null, birthDate: null, gender: null },
        });
      }
      Object.assign(booking, { status: "TICKETED", ticketedAt: now() });
      return companyBooking(booking);
    },

    "GET quotes/companies/:company": ({ company }) => own(db.quotes, company).map(quoteView),
    "POST quotes/companies/:company/:id/versions": ({ company, id, body }) => {
      const quote = ownQuote(id, company);
      if (["DONE", "LOST"].includes(quote.status)) fail(422, "Quote request is closed");
      need(body, "pricing", "departDate", "validUntil", "depositPercent");
      oneOf(body.pricing, ["PER_PERSON", "TOTAL"], "pricing");
      if (body.validUntil > body.departDate) fail(422, "Quote must expire before the departure");
      quote.versions.push({
        no: quote.versions.length + 1,
        sentAt: now(),
        ...pick(
          body,
          "pricing",
          "adultPrice",
          "childPrice",
          "totalAmount",
          "validUntil",
          "departDate",
          "depositPercent",
          "note",
        ),
      });
      quote.status = "QUOTED";
      return quoteView(quote);
    },
    "PATCH quotes/companies/:company/:id/status": ({ company, id, body }) => {
      const quote = ownQuote(id, company);
      oneOf(body.status, ["ACCEPTED", "DEPOSITED", "LOST"], "quote status");
      const from = { ACCEPTED: ["QUOTED"], DEPOSITED: ["ACCEPTED"], LOST: ["NEW", "QUOTED", "ACCEPTED", "DEPOSITED"] };
      if (!from[body.status].includes(quote.status)) fail(422, "Quote status cannot change this way");
      if (body.status === "LOST") need(body, "reason");
      quote.status = body.status;
      if (body.status === "ACCEPTED") quote.acceptedAt = now();
      if (body.status === "DEPOSITED") quote.depositedAt = now();
      if (body.status === "LOST") Object.assign(quote, { lostAt: now(), lostReason: body.reason });
      return quoteView(quote);
    },
    "POST quotes/companies/:company/:id/event": ({ company, id }) => {
      const quote = ownQuote(id, company);
      if (quote.status !== "DEPOSITED") fail(422, "Deposit is not received yet");
      groupFromQuote(db, quote);
      return quoteView(quote);
    },
  };
}

export { recountSeats };
