import { conflict, dateTimes, fail, find, need, newId, now, oneOf, paged, pick } from "./http.mjs";
import { tourImagePath } from "./tour-images.mjs";
import { recountSeats } from "./workspace.mjs";

/** By the first bytes, as a wrong extension proves nothing. */
const imageType = (file) =>
  file?.[0] === 0xff && file[1] === 0xd8
    ? "image/jpeg"
    : file?.subarray(1, 4).toString("latin1") === "PNG"
      ? "image/png"
      : null;

/** OpenAPI group `travel-admin` and the catalogue reads the admin app needs. */
export function travelRoutes(db) {
  const event = (id) => find(db.events, id, "Event");
  const ofEvent = (rows, id) => rows.filter((row) => row.eventId === Number(id));

  const tourSummary = (tour) => {
    const open = db.departures.filter((item) => item.tourId === tour.id && item.status === "OPEN");
    return {
      ...pick(tour, "id", "slug", "title", "durationDays", "durationNights", "departFrom", "categoryName"),
      ...pick(tour, "companyId", "status"),
      priceFrom: open.length ? Math.min(...open.map((item) => item.adultPrice ?? 0)) : null,
      nextDeparture: open.map((item) => item.departDate).sort()[0] ?? null,
    };
  };

  function tourBody(body, companyId, current) {
    need(body, "slug", "title", "durationDays", "departFrom", "actorUserId");
    if (!body.categoryId || !body.cancelPolicy || body.title.length < 10 || body.title.length > 120) {
      fail(422, "Thiếu thông tin bắt buộc của tour hoặc giá trị không hợp lệ.");
    }
    const isPrivate = body.saleMode && body.saleMode !== "JOIN";
    if (isPrivate && !(body.privateMinPax >= 2 && body.privateMinPax <= 500)) {
      fail(422, "Private tour requires a minimum group size between 2 and 500");
    }
    if (db.companies.find((item) => item.id === Number(companyId))?.verifyStatus !== "VERIFIED") {
      fail(422, "Only verified and active companies can publish tours");
    }
    if (db.tours.some((tour) => tour.slug === body.slug && tour !== current)) conflict();
    return {
      ...pick(body, "slug", "title", "durationDays", "durationNights", "departFrom", "transport", "cancelPolicy"),
      ...pick(body, "description", "code", "summary"),
      ...{ saleMode: body.saleMode ?? "JOIN", pickup: body.meetingPoint ?? null },
      ...{ minGroupSize: isPrivate ? body.privateMinPax : null, referencePrice: body.privateRefPrice ?? null },
      updatedAt: now(),
      categoryName: db.tourCategories.find((item) => item.id === body.categoryId)?.name ?? null,
      companyId: Number(companyId),
    };
  }

  function setTourStatus(id, from, to) {
    const tour = find(db.tours, id, "Tour");
    if (tour.status !== from) fail(422, `Tour is ${tour.status}, not ${from}`);
    Object.assign(tour, { status: to, updatedAt: now() });
    return tourSummary(tour);
  }

  function departureBody(body) {
    need(body, "departDate", "capacity", "actorUserId");
    if (body.capacity <= 0) fail(422, "Departure capacity must be positive");
    return pick(body, "departDate", "adultPrice", "childPrice", "capacity");
  }

  function guideBody(body) {
    need(body, "categoryId", "slug", "title", "content", "status", "actorUserId");
    oneOf(body.status, ["DRAFT", "PUBLISHED", "HIDDEN"], "article status");
    const category = find(db.guideCategories, body.categoryId, "Guide category");
    const destination = db.destinations.find((item) => item.id === body.destinationId);
    return {
      ...pick(body, "slug", "title", "summary", "content", "coverUrl", "readingMinutes", "status"),
      categorySlug: category.slug,
      categoryName: category.name,
      destinationSlug: destination?.slug ?? null,
      destinationName: destination?.name ?? null,
      publishedAt: body.status === "PUBLISHED" ? now() : null,
    };
  }
  const guideView = (guide) => ({ ...guide, status: undefined });

  function attendanceStats(eventId, stopId) {
    const total = ofEvent(db.participants, eventId).length;
    const rows = db.attendance.filter((item) => item.stopId === Number(stopId));
    const [present, late, absent, excused] = ["PRESENT", "LATE", "ABSENT", "EXCUSED"].map(
      (status) => rows.filter((item) => item.status === status).length,
    );
    return {
      ...{ eventId: Number(eventId), stopId: Number(stopId), total, present, late, absent, excused },
      notChecked: total - rows.length,
      attendanceRate: total ? Math.round(((present + late) / total) * 1000) / 10 : 0,
    };
  }

  return {
    "GET tours/categories": () => db.tourCategories,
    "GET guides/categories": () => db.guideCategories,
    "GET destinations": () => db.destinations,

    "GET tours": ({ query }) => {
      const rows = db.tours.filter((tour) => tour.status === "PUBLISHED").map(tourSummary);
      const size = Math.min(Number(query.get("size") ?? 20), 100);
      return {
        items: paged(rows, query),
        page: Number(query.get("page") ?? 0),
        ...{ size, totalItems: rows.length, totalPages: Math.ceil(rows.length / size) },
      };
    },
    "GET tours/:slug": ({ slug }) => {
      const tour = db.tours.find((item) => item.slug === slug && item.status === "PUBLISHED");
      if (!tour) fail(404, "Tour not found");
      return {
        tour: tourSummary(tour),
        ...pick(tour, "transport", "cancelPolicy", "destinations", "images", "itinerary", "inclusions"),
        departures: db.departures
          .filter((item) => item.tourId === tour.id)
          .map((item) => ({
            ...pick(item, "id", "adultPrice", "childPrice", "capacity", "seatsHeld", "status"),
            date: item.departDate,
          })),
      };
    },
    "POST tours/companies/:company": ({ company, body }) => {
      const content = { destinations: [], images: [], itinerary: [], inclusions: [] };
      const tour = { id: newId(), ...tourBody(body, company), status: "DRAFT", ...content };
      db.tours.push(tour);
      return tourSummary(tour);
    },
    "PUT tours/:id/companies/:company": ({ id, company, body }) => {
      const tour = find(db.tours, id, "Tour");
      if (tour.companyId !== Number(company)) fail(404, "Tour not found");
      if (tour.status === "HIDDEN") fail(422, "Hidden tour must be shown before editing");
      return tourSummary(Object.assign(tour, tourBody(body, company, tour)));
    },
    "PUT tours/:id/content": ({ id, body }) => {
      const tour = find(db.tours, id, "Tour");
      need(body, "destinations", "images", "days", "inclusions", "actorUserId");
      if (tour.status === "HIDDEN") fail(422, "Hidden tour must be shown before editing");
      if (body.images.length < 3) fail(422, "Tour requires at least three images");
      if (body.days.length !== tour.durationDays || body.days.some((day) => !day.title || !day.stops.length)) {
        fail(422, "Each itinerary day needs a title and at least one stop");
      }
      if (!body.inclusions.some((item) => item.kind === "INCLUDED")) {
        fail(422, "Tour requires at least one included service");
      }
      const images = body.images.map(({ fileId, alt, sortOrder }) => {
        const file = db.tourImages.find((item) => item.id === fileId && item.companyId === tour.companyId);
        if (!file) fail(422, "Tour image file does not belong to this company");
        return { url: tourImagePath(file), alt: alt ?? null, sortOrder };
      });
      if (body.destinations.filter((item) => item.primary).length !== 1) {
        fail(422, "Exactly one primary destination is required");
      }
      tour.destinations = body.destinations.map((item) => {
        const destination = find(db.destinations, item.destinationId, "Destination");
        return { ...pick(destination, "id", "slug", "name"), primary: Boolean(item.primary) };
      });
      tour.images = images;
      tour.itinerary = body.days;
      tour.inclusions = body.inclusions;
    },
    "POST tours/:id/publish": ({ id }) => setTourStatus(id, "DRAFT", "PUBLISHED"),
    "POST tours/:id/hide": ({ id }) => setTourStatus(id, "PUBLISHED", "HIDDEN"),
    "POST tours/:id/show": ({ id }) => setTourStatus(id, "HIDDEN", "PUBLISHED"),
    "POST companies/:company/tour-images": ({ company, file }) => {
      const type = imageType(file);
      if (!type || file.length > 10 * 1024 * 1024) {
        fail(422, "Ảnh không hợp lệ. Chỉ nhận JPG hoặc PNG tối đa 10 MB.");
      }
      const row = { id: newId(), companyId: Number(company), fileName: file.filename, mimeType: type, content: file };
      db.tourImages.push(row);
      return { ...pick(row, "id", "companyId", "fileName", "mimeType"), sizeBytes: file.length, purpose: "TOUR_IMAGE" };
    },
    "GET companies/:company/tour-images/:image": ({ company, image }) => {
      const row = find(db.tourImages, image, "File");
      if (row.companyId !== Number(company)) fail(404, "File not found");
      return { file: row.content, type: row.mimeType, disposition: 'inline; filename="photo"' };
    },
    "GET tours/:id/departures": ({ id }) => db.departures.filter((item) => item.tourId === Number(id)),
    "GET travel-companies/:slug": ({ slug }) => {
      const company = db.companies.find((item) => item.slug === slug && item.verifyStatus === "VERIFIED");
      if (!company) fail(404, "Company not found");
      return {
        ...pick(company, "id", "slug", "name", "hotline", "email", "address", "logoUrl", "description"),
        tours: db.tours.filter((tour) => tour.companyId === company.id && tour.status === "PUBLISHED").map(tourSummary),
      };
    },
    "POST tours/:id/departures": ({ id, body }) => {
      find(db.tours, id, "Tour");
      const departure = { id: newId(), tourId: Number(id), ...departureBody(body), seatsHeld: 0, status: "OPEN" };
      db.departures.push(departure);
      return departure;
    },
    "PUT tours/:id/departures/:departure": ({ departure, body }) => {
      const row = find(db.departures, departure, "Departure");
      if (body.capacity < row.seatsHeld) fail(422, "Capacity is below the seats already held");
      return Object.assign(row, departureBody(body));
    },
    "PATCH tours/:id/departures/:departure/status": ({ departure, body }) => {
      oneOf(body.status, ["OPEN", "CLOSED", "CANCELLED"], "departure status");
      return Object.assign(find(db.departures, departure, "Departure"), { status: body.status });
    },

    "GET guides": ({ query }) =>
      db.guides
        .filter((item) => item.status === "PUBLISHED")
        .filter((item) => !query.get("category") || item.categorySlug === query.get("category"))
        .map(guideView),
    "GET guides/:slug": ({ slug }) =>
      guideView(
        db.guides.find((item) => item.slug === slug && item.status === "PUBLISHED") ??
          fail(404, "Guide article not found"),
      ),
    "POST guides/admin": ({ body }) => {
      const guide = { id: newId(), ...guideBody(body) };
      db.guides.push(guide);
      return guideView(guide);
    },
    "PUT guides/admin/:id": ({ id, body }) =>
      guideView(Object.assign(find(db.guides, id, "Guide article"), guideBody(body))),

    "GET bookings/lookup": ({ query }) =>
      db.bookings.find((item) => item.code === query.get("code") && item.contactPhone === query.get("phone")) ??
      fail(404, "Booking not found"),
    "PATCH bookings/:code/status": ({ code, body }) => {
      oneOf(body.status, ["CONFIRMED", "PAID", "TICKETED", "CANCELLED", "EXPIRED"], "booking status");
      const booking = db.bookings.find((item) => item.code === code) ?? fail(404, "Booking not found");
      const next = {
        REQUESTED: ["CONFIRMED", "CANCELLED", "EXPIRED"],
        CONFIRMED: ["PAID", "CANCELLED", "EXPIRED"],
        PAID: ["TICKETED", "CANCELLED"],
      };
      if (!next[booking.status]?.includes(body.status)) fail(422, "Invalid booking status transition");
      booking.status = body.status;
      if (body.status === "CONFIRMED") {
        booking.confirmedAt = now();
        booking.holdExpiresAt = new Date(Date.now() + 86_400_000).toISOString();
      }
      if (body.status === "PAID") booking.paidAt = now();
      if (body.status === "TICKETED") booking.ticketedAt = now();
      if (body.status === "CANCELLED") booking.cancelReason = body.reason ?? null;
      recountSeats(db);
      return booking;
    },

    "GET events": ({ query }) => {
      const [companyId, owner] = [query.get("companyId"), query.get("ownerUserId")];
      if (!companyId && !owner) fail(422, "ownerUserId is required");
      return db.events.filter((item) =>
        companyId ? String(item.companyId) === companyId : String(item.ownerUserId) === owner && !item.companyId,
      );
    },
    "POST events": ({ body }) => {
      need(body, "ownerUserId", "name", "startAt", "endAt");
      dateTimes(body, "startAt", "endAt");
      if (body.kind) oneOf(body.kind, ["TOUR", "EVENT", "OTHER"], "event kind");
      if (Date.parse(body.endAt) <= Date.parse(body.startAt)) fail(422, "Event end must be after start");
      const id = newId();
      const row = {
        ...{ id, code: `EV${id}`, kind: body.kind ?? "TOUR", status: "DRAFT" },
        ...pick(body, "companyId", "ownerUserId", "name", "departureId", "startAt", "endAt"),
        ...pick(body, "meetingPoint", "contactName", "contactPhone"),
      };
      db.events.push(row);
      return row;
    },
    "GET events/:code": ({ code }) => db.events.find((item) => item.code === code) ?? fail(404, "Event not found"),
    "GET events/:event/stops": (p) => ofEvent(db.stops, p.event),
    "POST events/:event/stops": ({ event: id, body }) => {
      need(body, "sortOrder", "name");
      dateTimes(body, "gatherAt", "startAt", "endAt");
      if (body.startAt && body.endAt && Date.parse(body.endAt) <= Date.parse(body.startAt)) {
        fail(422, "Stop end must be after start");
      }
      const row = {
        ...{ id: newId(), eventId: event(id).id, requiresCheckin: body.requiresCheckin ?? true },
        ...pick(body, "sortOrder", "name", "address", "latitude", "longitude", "gatherAt", "startAt", "endAt"),
      };
      db.stops.push(row);
      return row;
    },
    "GET events/:event/stops/:stop/attendance": ({ event: eventId, stop }) =>
      ofEvent(db.participants, eventId).map(
        (person) =>
          db.attendance.find((item) => item.stopId === Number(stop) && item.participantId === person.id) ?? {
            ...{ id: null, eventId: Number(eventId), stopId: Number(stop), participantId: person.id },
            ...{ participantName: person.fullName, phone: person.phone, status: "NOT_CHECKED" },
            ...{ method: null, checkedAt: null, checkedBy: null },
          },
      ),
    "GET events/:event/stops/:stop/attendance/stats": (p) => attendanceStats(p.event, p.stop),
    "POST events/:event/stops/:stop/attendance": ({ event: eventId, stop, body }) => {
      need(body, "status", "method", "checkedBy");
      oneOf(body.status, ["PRESENT", "LATE", "ABSENT", "EXCUSED"], "attendance status");
      oneOf(body.method, ["QR", "MANUAL"], "attendance method");
      if (body.method === "QR" && !body.ticketCode) fail(422, "Ticket code is required for QR check-in");
      find(db.stops, stop, "Event stop");
      const person =
        ofEvent(db.participants, eventId).find((item) =>
          body.ticketCode ? item.ticketCode === body.ticketCode : item.id === body.participantId,
        ) ?? fail(404, "Participant not found");
      let row = db.attendance.find((item) => item.stopId === Number(stop) && item.participantId === person.id);
      if (!row) {
        row = { id: newId(), eventId: Number(eventId), stopId: Number(stop), participantId: person.id };
        db.attendance.push(row);
      }
      return Object.assign(row, pick(body, "status", "method", "checkedBy"), {
        ...{ participantName: person.fullName, phone: person.phone, checkedAt: now() },
      });
    },
    "GET events/:event/phases": (p) => ofEvent(db.phases, p.event),
    "POST events/:event/phases": ({ event: id, body }) => {
      need(body, "name");
      if (body.startDate && body.endDate && body.endDate < body.startDate) {
        fail(422, "Phase end must be on or after start");
      }
      const row = { id: newId(), eventId: event(id).id, ...pick(body, "name", "sortOrder", "startDate", "endDate") };
      db.phases.push(row);
      return row;
    },
    "GET events/:event/tasks": (p) => ofEvent(db.tasks, p.event),
    "POST events/:event/tasks": ({ event: id, body }) => {
      need(body, "title");
      dateTimes(body, "dueAt");
      const row = { id: newId(), eventId: event(id).id, ...pick(body, "phaseId", "title", "assigneeId", "dueAt") };
      db.tasks.push(Object.assign(row, { status: "TODO", doneAt: null }));
      return row;
    },
    "PATCH events/:event/tasks/:task/status": ({ task, body }) => {
      oneOf(body.status, ["TODO", "DOING", "DONE"], "task status");
      const doneAt = body.status === "DONE" ? now() : null;
      return Object.assign(find(db.tasks, task, "Event task"), { status: body.status, doneAt });
    },
    "GET events/:event/participants": (p) => ofEvent(db.participants, p.event),
    "POST events/:event/participants": ({ event: eventId, body }) => {
      need(body, "fullName");
      if (body.gender) oneOf(body.gender, ["MALE", "FEMALE", "OTHER"], "gender");
      if (body.phone && ofEvent(db.participants, event(eventId).id).some((item) => item.phone === body.phone)) {
        conflict();
      }
      const id = newId();
      const row = {
        ...{ id, eventId: Number(eventId), ticketCode: `VE${id}`, ticketStatus: "NOT_SENT", ticketSentAt: null },
        ...pick(body, "fullName", "phone", "email", "idNumber", "birthDate", "gender"),
      };
      db.participants.push(row);
      return row;
    },
    "POST events/:event/participants/:participant/ticket-sent": ({ participant }) =>
      Object.assign(find(db.participants, participant, "Participant"), { ticketStatus: "SENT", ticketSentAt: now() }),
    "GET events/:event/members": (p) => ofEvent(db.members, p.event),
    "POST events/:event/members": ({ event: id, body }) => {
      need(body, "userId");
      const row = { id: newId(), eventId: event(id).id, ...pick(body, "userId", "employeeId", "roleId") };
      db.members.push(row);
      return row;
    },
    "GET events/:event/reminders": (p) => ofEvent(db.reminders, p.event),
    "POST events/:event/reminders": ({ event: id, body }) => {
      need(body, "target", "channel", "scheduledAt", "message");
      dateTimes(body, "scheduledAt");
      if (!["ALL", "NOT_CHECKED"].includes(body.target) || !["APP", "SMS"].includes(body.channel)) {
        fail(422, "Invalid reminder target or channel");
      }
      if (Date.parse(body.scheduledAt) <= Date.now()) fail(422, "Reminder time must be in the future");
      const row = {
        ...{ id: newId(), eventId: event(id).id, status: "SCHEDULED", sentAt: null },
        ...pick(body, "stopId", "target", "channel", "offsetMinutes", "scheduledAt", "message"),
      };
      db.reminders.push(row);
      return row;
    },
    "PATCH events/:event/reminders/:reminder/cancel": ({ reminder }) =>
      Object.assign(find(db.reminders, reminder, "Event reminder"), { status: "CANCELLED" }),
  };
}
