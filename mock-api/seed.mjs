/** Invented data around today, so there is always an event running, one coming and one finished. */
const DAY = 86_400_000;
const ZONE = 7 * 3_600_000;
const HO = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Vũ", "Đặng", "Bùi", "Đỗ", "Ngô"];
const DEM = ["Văn", "Thị", "Minh", "Thu", "Đức", "Ngọc", "Gia", "Hoài", "Quang"];
const TEN = ["An", "Bình", "Châu", "Dũng", "Giang", "Hà", "Hải", "Hạnh", "Hiếu", "Hoa", "Huy"];

/** Deterministic: every start shows the same people. */
function random(seed) {
  let state = seed;
  return () => (state = (state * 1103515245 + 12345) % 2147483648) / 2147483648;
}

/** `[[a, b], …]` → `[{x: a, y: b}, …]`. */
const table = (columns, rows) =>
  rows.map((cells) => Object.fromEntries(columns.map((name, index) => [name, cells[index]])));

export function createSeed() {
  const localDate = (offset = 0) => new Date(Date.now() + ZONE + offset * DAY).toISOString().slice(0, 10);
  const at = (offset, time) => new Date(`${localDate(offset)}T${time}:00+07:00`).toISOString();
  const inMinutes = (minutes) => new Date(Date.now() + minutes * 60_000).toISOString();
  const next = random(7);
  const any = (list) => list[Math.floor(next() * list.length)];
  let id = 0;
  const row = (data) => ({ id: ++id, ...data });

  const companies = [
    {
      ...{ id: 1, slug: "xanh-travel", name: "Công ty Du lịch Xanh Travel", taxCode: "0109876543" },
      ...{ hotline: "0900000100", email: "lienhe@example.com", address: "18 Lý Thái Tổ, Hoàn Kiếm, Hà Nội" },
      ...{ logoUrl: null, description: "Tour trong nước cho gia đình, trường học và doanh nghiệp." },
      ...{ verifyStatus: "VERIFIED", verifyNote: null },
    },
    {
      ...{ id: 2, slug: "bien-dong-tour", name: "Công ty Biển Đông Tour", taxCode: "0401234567" },
      ...{ hotline: "0900000200", email: "biendong@example.com", address: "25 Bạch Đằng, Hải Châu, Đà Nẵng" },
      ...{ logoUrl: null, description: "Tour biển đảo miền Trung.", verifyStatus: "PENDING", verifyNote: null },
    },
  ];

  const settings = table(
    ["kind", "code", "name"],
    [
      ["DEPARTMENT", "BGD", "Ban Giám đốc"],
      ["DEPARTMENT", "DH", "Phòng Điều hành"],
      ["DEPARTMENT", "HDV", "Phòng Hướng dẫn"],
      ["DEPARTMENT", "KD", "Phòng Kinh doanh"],
      ["POSITION", "GD", "Giám đốc"],
      ["POSITION", "TP", "Trưởng phòng"],
      ["POSITION", "NV", "Nhân viên"],
      ["EVENT_ROLE", "TD", "Trưởng đoàn"],
      ["EVENT_ROLE", "HDV", "Hướng dẫn viên"],
      ["EVENT_ROLE", "HC", "Hậu cần"],
    ],
  ).map(row);
  const setting = (kind, code) => settings.find((item) => item.code === code && item.kind === kind).id;

  const employees = [
    ["NV001", "Lê Minh Châu", "MANAGER", "ACTIVE", "BGD", "GD"],
    ["NV002", "Phan Thị Ngọc", "MANAGER", "ACTIVE", "DH", "TP"],
    ["NV003", "Nguyễn Minh Tuấn", "OPERATOR", "ACTIVE", "DH", "NV"],
    ["NV004", "Trần Thu Hà", "GUIDE", "ACTIVE", "HDV", "TP"],
    ["NV005", "Phạm Đức Long", "GUIDE", "ACTIVE", "HDV", "NV"],
    ["NV006", "Vũ Hoài An", "GUIDE", "ON_LEAVE", "HDV", "NV"],
    ["NV007", "Đặng Quang Hải", "OPERATOR", "ACTIVE", "KD", "NV"],
    ["NV008", "Bùi Ngọc Hoa", "GUIDE", "INVITED", "HDV", "NV"],
    ["NV009", "Hoàng Gia Bình", "GUIDE", "LOCKED", "HDV", "NV"],
  ].map(([code, fullName, accessRole, status, department, position], index) => ({
    ...{ id: index + 1, companyId: 1, code, fullName, accessRole, status },
    phone: `090000010${index + 1}`,
    // The first four are the demo accounts, so "my tasks" finds them.
    email: `${["owner", "manager", "operator", "guide"][index] ?? code.toLowerCase()}@example.com`,
    departmentId: setting("DEPARTMENT", department),
    positionId: setting("POSITION", position),
  }));
  // Made at sign-up: the row that approves requests for the company's account.
  employees.push({
    ...{ id: 10, companyId: 1, code: "OWNER", fullName: "Chủ tài khoản", accessRole: "OWNER", status: "ACTIVE" },
    ...{ phone: "0900000110", email: "chu@example.com", departmentId: null, positionId: null },
  });

  const destinations = table(
    ["slug", "name", "region"],
    [
      ["ha-noi", "Hà Nội", "Miền Bắc"],
      ["ha-long", "Hạ Long", "Miền Bắc"],
      ["sa-pa", "Sa Pa", "Miền Bắc"],
      ["hoi-an", "Hội An", "Miền Trung"],
      ["da-lat", "Đà Lạt", "Tây Nguyên"],
      ["phu-quoc", "Phú Quốc", "Miền Nam"],
    ],
  ).map((item, sortOrder) =>
    row({ ...item, province: item.name, intro: null, coverUrl: null, sortOrder, status: "PUBLISHED" }),
  );
  const tourCategories = table(
    ["slug", "name"],
    [
      ["nghi-duong", "Nghỉ dưỡng"],
      ["van-hoa", "Văn hoá – lịch sử"],
      ["mao-hiem", "Khám phá – mạo hiểm"],
      ["hoc-sinh", "Học sinh – sinh viên"],
    ],
  ).map(row);
  const guideCategories = table(
    ["slug", "name"],
    [
      ["kinh-nghiem", "Kinh nghiệm đi lại"],
      ["am-thuc", "Ẩm thực"],
      ["chuan-bi", "Chuẩn bị hành lý"],
    ],
  ).map(row);

  const dayStops = table(
    ["atTime", "title", "sortOrder"],
    [
      ["07:00", "Ăn sáng, tập trung", 0],
      ["09:30", "Tham quan theo chương trình", 1],
      ["17:30", "Về khách sạn", 2],
    ],
  );
  const inclusions = table(
    ["kind", "content", "sortOrder"],
    [
      ["INCLUDED", "Xe đưa đón theo lịch trình", 0],
      ["INCLUDED", "Khách sạn 3 sao, 2 người một phòng", 1],
      ["INCLUDED", "Các bữa ăn theo chương trình", 2],
      ["EXCLUDED", "Chi phí cá nhân, đồ uống", 3],
    ],
  );
  const tours = [
    ["ha-long-3n2d", "Hạ Long – Đảo Ti Tốp 3 ngày 2 đêm", 3, "ha-long", "Nghỉ dưỡng", 1],
    ["sa-pa-fansipan-3n2d", "Sa Pa – Fansipan 3 ngày 2 đêm", 3, "sa-pa", "Khám phá – mạo hiểm", 1],
    ["city-tour-ha-noi", "City tour Hà Nội 1 ngày", 1, "ha-noi", "Học sinh – sinh viên", 1],
    ["hoi-an-da-nang", "Hội An – Đà Nẵng 4 ngày 3 đêm", 4, "hoi-an", "Văn hoá – lịch sử", 2],
  ].map(([slug, title, days, place, categoryName, companyId]) => {
    const destination = destinations.find((item) => item.slug === place);
    return row({
      ...{ slug, title, durationDays: days, durationNights: days - 1, departFrom: "Hà Nội" },
      ...{ categoryName, companyId, status: "PUBLISHED", transport: "Xe khách 29 chỗ", images: [], inclusions },
      cancelPolicy: "Huỷ trước 7 ngày: hoàn 100%. Huỷ trước 3 ngày: hoàn 50%.",
      destinations: [{ id: destination.id, slug: place, name: destination.name, primary: true }],
      itinerary: Array.from({ length: days }, (_, index) => ({
        dayNo: index + 1,
        title: index === 0 ? "Khởi hành" : index === days - 1 ? "Trở về" : "Tham quan",
        stops: dayStops,
      })),
    });
  });
  const departures = tours
    .filter((tour) => tour.companyId === 1)
    .flatMap((tour, index) =>
      [6, 20, 41].map((offset, order) =>
        row({
          ...{ tourId: tour.id, departDate: localDate(offset + index), capacity: 29, status: "OPEN" },
          ...{ adultPrice: 1_890_000 + index * 700_000, childPrice: 1_290_000 + index * 500_000 },
          seatsHeld: [27, 12, 0][order],
        }),
      ),
    );
  const bookings = [
    ["UNU-A1B2C3", "REQUESTED", 2, 1, "Đỗ Thu Giang"],
    ["UNU-D4E5F6", "CONFIRMED", 4, 0, "Ngô Quang Hiếu"],
  ].map(([code, status, adults, children, contactName], index) => {
    const { id: departureId, tourId, adultPrice, childPrice } = departures[index];
    return row({
      ...{ code, status, adults, children, contactName, departureId, tourId, adultPrice, childPrice },
      ...{ companyId: 1, userId: null, contactPhone: `090000030${index + 1}`, contactEmail: "khach@example.com" },
      ...{ totalAmount: adults * adultPrice + children * childPrice, holdExpiresAt: inMinutes(1200) },
      ...{ createdAt: inMinutes(-240), confirmedAt: status === "CONFIRMED" ? inMinutes(-60) : null, paidAt: null },
    });
  });

  const lead = { contactName: "Trần Thu Hà", contactPhone: "0900000104" };
  const event = (data) =>
    row({ companyId: 1, ownerUserId: 2, departureId: null, kind: "TOUR", status: "DRAFT", ...lead, ...data });
  const live = event({
    ...{ code: "HN-0921", name: "City tour Hà Nội – Trường THPT Chu Văn An" },
    ...{ startAt: inMinutes(-240), endAt: inMinutes(360), meetingPoint: "Cổng trường, 10 Thuỵ Khuê" },
  });
  const halong = event({
    ...{ code: "HL-1204", name: "Hạ Long 3 ngày 2 đêm – Đoàn gia đình", departureId: departures[0].id },
    ...{ startAt: at(6, "06:30"), endAt: at(8, "19:00"), meetingPoint: "Nhà hát Lớn Hà Nội" },
  });
  const meeting = event({
    ...{ code: "HNKH-26", name: "Hội nghị khách hàng cuối năm", kind: "EVENT", contactName: null, contactPhone: null },
    ...{ startAt: at(12, "08:00"), endAt: at(12, "17:00"), meetingPoint: "Khách sạn Melia, 44B Lý Thường Kiệt" },
  });
  const sapa = event({
    ...{ code: "SP-1180", name: "Sa Pa – Fansipan, đoàn công ty" },
    ...{ startAt: at(-12, "05:30"), endAt: at(-10, "20:00"), meetingPoint: "Bến xe Mỹ Đình" },
  });
  const tamdao = event({
    ...{ companyId: null, ownerUserId: 6, code: "TD-0007", name: "Tam Đảo 2 ngày cùng nhóm bạn", kind: "OTHER" },
    ...{ startAt: at(4, "07:00"), endAt: at(5, "16:00"), meetingPoint: "Big C Thăng Long" },
  });

  const stops = [
    [live, 1, "Tập trung tại trường", "10 Thuỵ Khuê, Tây Hồ", inMinutes(-240)],
    [live, 2, "Lăng Chủ tịch Hồ Chí Minh", "2 Hùng Vương, Ba Đình", inMinutes(-170)],
    [live, 3, "Văn Miếu – Quốc Tử Giám", "58 Quốc Tử Giám, Đống Đa", inMinutes(-12)],
    [live, 4, "Ăn trưa", "Nhà hàng Sen Tây Hồ", inMinutes(90), false],
    [live, 5, "Bảo tàng Dân tộc học", "Nguyễn Văn Huyên, Cầu Giấy", inMinutes(180)],
    [halong, 1, "Nhà hát Lớn Hà Nội", "1 Tràng Tiền", at(6, "06:30")],
    [halong, 2, "Bến tàu Tuần Châu", "Đảo Tuần Châu", at(6, "10:30")],
    [halong, 3, "Đảo Ti Tốp", "Vịnh Hạ Long", at(7, "09:00")],
    [halong, 4, "Trở về", "Nhà hát Lớn Hà Nội", at(8, "14:00"), false],
    [meeting, 1, "Đón khách", "Sảnh tầng 1", at(12, "08:00")],
    [sapa, 1, "Bến xe Mỹ Đình", "20 Phạm Hùng", at(-12, "05:30")],
    [sapa, 2, "Ga cáp treo Fansipan", "Sa Pa", at(-11, "08:00")],
    [tamdao, 1, "Big C Thăng Long", "222 Trần Duy Hưng", at(4, "07:00")],
  ].map(([owner, sortOrder, name, address, gatherAt, requiresCheckin = true]) =>
    row({
      ...{ eventId: owner.id, sortOrder, name, address, latitude: null, longitude: null },
      ...{ gatherAt, startAt: gatherAt, endAt: null, requiresCheckin },
    }),
  );

  const people = (owner, count, sentShare) =>
    Array.from({ length: count }, (_, index) => {
      const number = String(index + 1).padStart(3, "0");
      const isSent = next() < sentShare;
      return row({
        ...{ eventId: owner.id, fullName: `${any(HO)} ${any(DEM)} ${any(TEN)}`, email: null },
        phone: `0900${String(owner.id % 1000).padStart(3, "0")}${number}`,
        idNumber: next() < 0.9 ? `0012${String(Math.floor(next() * 1e8)).padStart(8, "0")}` : null,
        birthDate: `${1970 + Math.floor(next() * 40)}-0${1 + Math.floor(next() * 9)}-1${Math.floor(next() * 9)}`,
        gender: next() < 0.5 ? "MALE" : "FEMALE",
        ticketCode: `VE${owner.id}${number}`,
        ticketStatus: isSent ? "SENT" : "NOT_SENT",
        ticketSentAt: isSent ? at(-2, "09:00") : null,
      });
    });
  const [livePeople, halongPeople, sapaPeople, tamdaoPeople] = [
    people(live, 46, 1),
    people(halong, 27, 0.7),
    people(sapa, 32, 1),
    people(tamdao, 14, 0.8),
  ];
  const attendance = [
    [stops[0], livePeople, 1],
    [stops[1], livePeople, 0.97],
    [stops[2], livePeople, 0.78],
    [stops[10], sapaPeople, 1],
    [stops[11], sapaPeople, 0.94],
  ].flatMap(([stop, list, share]) =>
    list.flatMap((person) => {
      const chance = next();
      if (chance > share) return [];
      return row({
        ...{ eventId: stop.eventId, stopId: stop.id, participantId: person.id, participantName: person.fullName },
        ...{ phone: person.phone, status: chance < 0.02 ? "EXCUSED" : chance < 0.08 ? "LATE" : "PRESENT" },
        ...{ method: next() < 0.8 ? "QR" : "MANUAL", checkedAt: stop.gatherAt, checkedBy: 5 },
      });
    }),
  );

  const phases = [
    [halong, 1, "Chuẩn bị", -8, 2],
    [halong, 2, "Chốt đoàn", 3, 5],
    [halong, 3, "Trong chuyến đi", 6, 8],
    [live, 1, "Chuẩn bị", -10, -1],
  ].map(([owner, sortOrder, name, from, to]) =>
    row({ eventId: owner.id, name, sortOrder, startDate: localDate(from), endDate: localDate(to) }),
  );
  const tasks = [
    [phases[0], "Đặt xe 29 chỗ", 3, at(-3, "17:00"), "DONE"],
    [phases[0], "Đặt phòng khách sạn", 3, at(-1, "17:00"), "DOING"],
    [phases[0], "Thu thập số CCCD của đoàn", null, at(2, "17:00"), "TODO"],
    [phases[1], "Gửi vé QR cho cả đoàn", 4, at(4, "12:00"), "TODO"],
    [phases[1], "Gọi xác nhận nhà hàng", 7, at(5, "12:00"), "TODO"],
    [phases[3], "In biển tên đoàn", 5, at(-1, "15:00"), "DONE"],
  ].map(([phase, title, assigneeId, dueAt, status]) =>
    row({
      ...{ eventId: phase.eventId, phaseId: phase.id, title, assigneeId, dueAt, status },
      doneAt: status === "DONE" ? dueAt : null,
    }),
  );
  const members = [live, halong].map((owner) =>
    row({ eventId: owner.id, userId: 5, employeeId: 4, roleId: setting("EVENT_ROLE", "TD") }),
  );
  const reminders = [
    [live, stops[1], "ALL", "APP", inMinutes(-200), "Xe đón đoàn đi Lăng Bác sau 30 phút nữa.", "SENT"],
    [live, stops[2], "NOT_CHECKED", "SMS", inMinutes(-5), "Bạn chưa điểm danh tại Văn Miếu.", "SENT"],
    [live, stops[4], "ALL", "APP", inMinutes(150), "Tập trung tại Bảo tàng Dân tộc học.", "SCHEDULED"],
    [halong, stops[5], "ALL", "APP", at(5, "19:00"), "Ngày mai 6:30 tập trung tại Nhà hát Lớn.", "SCHEDULED"],
  ].map(([owner, stop, target, channel, scheduledAt, message, status]) =>
    row({
      ...{ eventId: owner.id, stopId: stop.id, target, channel, offsetMinutes: null, scheduledAt, message, status },
      sentAt: status === "SENT" ? scheduledAt : null,
    }),
  );

  const schedules = [
    [4, "EVENT", "Trưởng đoàn", live.startAt, live.endAt, live],
    [4, "EVENT", "Trưởng đoàn", halong.startAt, halong.endAt, halong],
    [5, "EVENT", "Hướng dẫn viên", halong.startAt, halong.endAt, halong],
    [3, "SHIFT", "Trực điều hành", at(1, "08:00"), at(1, "17:30")],
    [7, "BUSY", "Khám sức khoẻ", at(2, "08:00"), at(2, "12:00")],
  ].map(([employeeId, kind, title, startAt, endAt, owner]) =>
    row({
      ...{ employeeId, fullName: employees[employeeId - 1].fullName, kind, title, startAt, endAt },
      ...{ eventId: owner?.id ?? null, eventName: owner?.name ?? null },
    }),
  );

  const sheets = employees
    .filter((person) => !["INVITED", "LOCKED"].includes(person.status))
    .flatMap((person) =>
      Array.from({ length: 46 }, (_, index) => index - 45).flatMap((offset) => {
        const workDate = localDate(offset);
        const weekday = new Date(`${workDate}T00:00:00Z`).getUTCDay();
        if (weekday === 0 || (offset === 0 && person.id === 7)) return [];
        const chance = next();
        let mark = weekday === 6 ? "H" : chance < 0.07 ? "M" : chance < 0.1 ? "P" : chance < 0.11 ? "V" : "X";
        if (person.accessRole === "GUIDE" && chance > 0.7) mark = "T";
        if (person.status === "ON_LEAVE" && offset > -6) mark = "P";
        const worked = !["P", "V"].includes(mark);
        const checkIn = mark === "M" ? "08:32" : `07:${45 + Math.floor(next() * 14)}`;
        const checkOut = mark === "H" ? "12:05" : "17:36";
        return {
          ...{ employeeId: person.id, fullName: person.fullName, workDate, mark },
          checkInAt: worked ? at(offset, checkIn) : null,
          checkOutAt: worked && offset < 0 ? at(offset, checkOut) : null,
          workUnits: { X: 1, H: 0.5, M: 1, T: 1, P: 0, V: 0 }[mark],
          source: mark === "T" ? "EVENT" : worked ? "APP" : "REQUEST",
        };
      }),
    );
  const requests = [
    [5, "LEAVE", at(9, "08:00"), at(10, "17:30"), "Việc gia đình", "PENDING"],
    [7, "CORRECTION", at(-1, "08:00"), at(-1, "17:30"), "Quên chấm ra, về lúc 17:35", "PENDING"],
    [5, "LEAVE", at(3, "08:00"), at(4, "17:30"), "Khám sức khoẻ", "APPROVED"],
    [3, "LATE", at(-3, "08:00"), at(-3, "09:00"), "Xe hỏng giữa đường", "APPROVED"],
  ].map(([employeeId, kind, fromAt, toAt, reason, status]) =>
    row({ employeeId, kind, fromAt, toAt, reason, status, approveNote: null }),
  );

  const plans = table(
    ["code", "name", "priceMonth", "maxEmployees", "maxActiveEvents", "maxParticipantsPerEvent", "smsPerMonth"],
    [
      ["START", "Khởi đầu", 490_000, 10, 10, 200, 300],
      ["BIZ", "Doanh nghiệp", 1_190_000, 50, 50, 500, 1000],
      ["PLUS", "Doanh nghiệp Plus", 2_390_000, 200, 150, 2000, 2500],
    ],
  ).map((plan) => row({ ...plan, priceYear: plan.priceMonth * 10 }));
  const payments = table(
    ["orderId", "code", "kind", "method", "amount", "paidAt"],
    [
      [901, "DH0214", "SMS", "VIETQR", 1_750_000, at(-18, "10:20")],
      [902, "DH0041", "PLAN", "CARD", 11_900_000, at(-120, "14:05")],
    ],
  ).map((item) => row({ ...item, companyId: 1, status: "SUCCESS", expiresAt: null }));
  const invoices = payments.map((item, index) => {
    const amount = Math.round(item.amount / 1.1);
    const invoiceNo = ["00001842", "00000311"][index];
    return row({
      ...{ companyId: 1, orderId: item.orderId, invoiceSeries: "1C26TOV", invoiceNo, amount, totalAmount: item.amount },
      ...{ buyerName: companies[0].name, buyerTaxCode: companies[0].taxCode, vatAmount: item.amount - amount },
      ...{ status: "ISSUED", fileUrl: `https://invoice.example.com/${invoiceNo}.pdf` },
    });
  });
  const documents = [
    [1, "BUSINESS_REG", "APPROVED", null],
    [1, "TRAVEL_LICENSE", "APPROVED", localDate(24)],
    [2, "BUSINESS_REG", "PENDING", null],
    [2, "TRAVEL_LICENSE", "PENDING", localDate(400)],
  ].map(([companyId, kind, status, expiryDate]) =>
    row({
      ...{ companyId, kind, status, expiryDate, reviewNote: null },
      fileUrl: `https://files.example.com/${kind.toLowerCase()}.pdf`,
    }),
  );
  const guides = [
    ["di-sa-pa-mua-nao-dep", "Đi Sa Pa mùa nào đẹp nhất", guideCategories[0], destinations[2], 6],
    ["an-gi-o-hoi-an", "Ăn gì ở Hội An trong một ngày", guideCategories[1], destinations[3], 4],
  ].map(([slug, title, category, destination, readingMinutes]) =>
    row({
      ...{ slug, title, categorySlug: category.slug, categoryName: category.name, readingMinutes, coverUrl: null },
      ...{ destinationSlug: destination.slug, destinationName: destination.name, status: "PUBLISHED" },
      summary: "Những điều nên biết trước khi đi, gói gọn trong một bài.",
      content: "Đi vào mùa khô để trời quang.\n\nMang giày đế bám và áo khoác mỏng.",
      publishedAt: at(-20, "08:00"),
    }),
  );

  return {
    ...{ today: localDate(), companies, settings, employees, documents },
    ...{ destinations, tourCategories, guideCategories, guides, tours, departures, bookings },
    events: [live, halong, meeting, sapa, tamdao],
    ...{ stops, attendance, phases, tasks, members, reminders },
    ...{ schedules, sheets, requests, plans, payments, invoices },
    participants: [...livePeople, ...halongPeople, ...sapaPeople, ...tamdaoPeople],
    policy: {
      ...{ workStart: "08:00", workEnd: "17:30", breakMinutes: 60, lateGraceMinutes: 15 },
      ...{ workdays: "1,2,3,4,5,6", tourDayUnits: 1 },
    },
    subscription: {
      ...{ smsBalance: 3180, planId: plans[1].id, endDate: localDate(86) },
      ...{ maxEmployees: 50, maxActiveEvents: 50, maxParticipantsPerEvent: 500 },
    },
  };
}
