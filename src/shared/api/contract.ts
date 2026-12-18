/**
 * Response shapes of the backend, taken from its OpenAPI document (groups
 * `travel-admin` and `organization-admin`, plus the public catalogue reads
 * the admin screens need). Fields the document marks optional are nullable.
 *
 * The document types every status as a plain string. The values in `enums.ts`
 * were found by probing the validators.
 */

export type Company = {
  id: number;
  slug: string;
  name: string;
  taxCode: string | null;
  hotline: string | null;
  email: string | null;
  address: string | null;
  logoUrl: string | null;
  description: string | null;
  verifyStatus: string | null;
  verifyNote: string | null;
};

export type CompanySetting = {
  id: number;
  kind: string;
  code: string;
  name: string;
};

export type WorkPolicy = {
  workStart: string | null;
  workEnd: string | null;
  breakMinutes: number | null;
  lateGraceMinutes: number | null;
  workdays: string | null;
  tourDayUnits: number | null;
};

export type Schedule = {
  id: number;
  employeeId: number | null;
  fullName: string;
  kind: string;
  title: string;
  startAt: string | null;
  endAt: string | null;
  eventId: number | null;
  eventName: string | null;
};

export type Employee = {
  id: number;
  code: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  accessRole: string | null;
  status: string;
  departmentId: number | null;
  positionId: number | null;
};

export type CompanyDocument = {
  id: number;
  kind: string;
  fileUrl: string | null;
  expiryDate: string | null;
  status: string;
  reviewNote: string | null;
};

export type Subscription = {
  smsBalance: number | null;
  planId: number | null;
  endDate: string | null;
  maxEmployees: number | null;
  maxActiveEvents: number | null;
  maxParticipantsPerEvent: number | null;
  employees: number | null;
  activeEvents: number | null;
};

export type LeaveRequest = {
  id: number;
  employeeId: number | null;
  kind: string;
  fromAt: string | null;
  toAt: string | null;
  reason: string | null;
  status: string;
  approveNote: string | null;
};

export type Payment = {
  id: number;
  orderId: number | null;
  code: string;
  kind: string;
  method: string | null;
  amount: number | null;
  status: string;
  paidAt: string | null;
  expiresAt: string | null;
};

export type Invoice = {
  id: number;
  orderId: number | null;
  invoiceSeries: string | null;
  invoiceNo: string | null;
  buyerName: string | null;
  buyerTaxCode: string | null;
  amount: number | null;
  vatAmount: number | null;
  totalAmount: number | null;
  status: string;
  fileUrl: string | null;
};

export type EmployeeTask = {
  id: number;
  eventId: number | null;
  title: string;
  dueAt: string | null;
  status: string;
};

export type AttendanceSheet = {
  employeeId: number | null;
  fullName: string;
  workDate: string | null;
  checkInAt: string | null;
  checkOutAt: string | null;
  mark: string | null;
  workUnits: number | null;
  source: string | null;
};

export type Plan = {
  id: number;
  code: string;
  name: string;
  priceMonth: number | null;
  priceYear: number | null;
  maxEmployees: number | null;
  maxActiveEvents: number | null;
  maxParticipantsPerEvent: number | null;
  smsPerMonth: number | null;
};

export type Checkout = {
  id: number;
  code: string;
  totalAmount: number | null;
  method: string | null;
  checkoutUrl: string | null;
};

export type Invitation = {
  employeeId: number | null;
  token: string | null;
};

export type TourSummary = {
  id: number;
  slug: string;
  title: string;
  durationDays: number | null;
  durationNights: number | null;
  departFrom: string | null;
  priceFrom: number | null;
  nextDeparture: string | null;
  categoryName: string | null;
  companyId: number | null;
  status: string;
};

export type TourDeparture = {
  id: number;
  tourId: number | null;
  departDate: string | null;
  adultPrice: number | null;
  childPrice: number | null;
  capacity: number | null;
  seatsHeld: number | null;
  status: string;
};

export type TourDetail = {
  tour: TourSummary;
  transport: string | null;
  cancelPolicy: string | null;
  destinations: TourDestination[];
  images: TourImage[];
  itinerary: TourDay[];
  inclusions: TourInclusion[];
  departures: TourDetailDeparture[];
};

export type TravelEvent = {
  id: number;
  companyId: number | null;
  ownerUserId: number | null;
  code: string;
  name: string;
  kind: string;
  departureId: number | null;
  startAt: string | null;
  endAt: string | null;
  meetingPoint: string | null;
  contactName: string | null;
  contactPhone: string | null;
  status: string;
};

export type EventTask = {
  id: number;
  eventId: number | null;
  phaseId: number | null;
  title: string;
  assigneeId: number | null;
  dueAt: string | null;
  status: string;
  doneAt: string | null;
};

export type EventStop = {
  id: number;
  eventId: number | null;
  sortOrder: number | null;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  gatherAt: string | null;
  startAt: string | null;
  endAt: string | null;
  requiresCheckin: boolean;
};

export type EventPhase = {
  id: number;
  eventId: number | null;
  name: string;
  sortOrder: number | null;
  startDate: string | null;
  endDate: string | null;
};

export type EventMember = {
  id: number;
  eventId: number | null;
  userId: number | null;
  employeeId: number | null;
  roleId: number | null;
};

export type EventReminder = {
  id: number;
  eventId: number | null;
  stopId: number | null;
  target: string | null;
  channel: string | null;
  offsetMinutes: number | null;
  scheduledAt: string | null;
  message: string | null;
  status: string;
  sentAt: string | null;
};

export type Participant = {
  id: number;
  eventId: number | null;
  fullName: string;
  phone: string | null;
  email: string | null;
  idNumber: string | null;
  birthDate: string | null;
  gender: string | null;
  ticketCode: string | null;
  ticketStatus: string | null;
  ticketSentAt: string | null;
};

export type Attendance = {
  id: number;
  eventId: number | null;
  stopId: number | null;
  participantId: number | null;
  participantName: string | null;
  phone: string | null;
  status: string;
  method: string | null;
  checkedAt: string | null;
  checkedBy: number | null;
};

export type AttendanceStats = {
  eventId: number | null;
  stopId: number | null;
  total: number | null;
  present: number | null;
  late: number | null;
  absent: number | null;
  excused: number | null;
  notChecked: number | null;
  attendanceRate: number | null;
};

export type GuideArticle = {
  id: number;
  slug: string;
  title: string;
  summary: string | null;
  content: string | null;
  coverUrl: string | null;
  readingMinutes: number | null;
  categorySlug: string | null;
  categoryName: string | null;
  destinationSlug: string | null;
  destinationName: string | null;
  publishedAt: string | null;
};

export type Booking = {
  id: number;
  code: string;
  departureId: number | null;
  tourId: number | null;
  companyId: number | null;
  userId: number | null;
  contactName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  adults: number | null;
  children: number | null;
  adultPrice: number | null;
  childPrice: number | null;
  totalAmount: number | null;
  status: string;
  holdExpiresAt: string | null;
  createdAt: string | null;
  confirmedAt: string | null;
  paidAt: string | null;
};

export type TravelCategory = {
  id: number;
  slug: string;
  name: string;
};

export type Destination = {
  id: number;
  slug: string;
  name: string;
  region: string | null;
  province: string | null;
  intro: string | null;
  coverUrl: string | null;
  sortOrder: number | null;
  status: string;
  createdAt: string | null;
  updatedAt: string | null;
};

export type TourDestination = {
  id: number;
  slug: string;
  name: string;
  primary: boolean;
};

export type TourImage = {
  url: string | null;
  alt: string | null;
  sortOrder: number | null;
};

export type TourDay = {
  dayNo: number | null;
  title: string;
  stops: TourDayStop[];
};

export type TourInclusion = {
  kind: string;
  content: string | null;
  sortOrder: number | null;
};

export type TourDetailDeparture = {
  id: number;
  date: string | null;
  adultPrice: number | null;
  childPrice: number | null;
  capacity: number | null;
  seatsHeld: number | null;
  status: string;
};

export type TourDayStop = {
  atTime: string | null;
  title: string;
  sortOrder: number | null;
};

/** Answer of every organisation command that returns only an id. */
export type IdResponse = { id: number };

/** Page of the public tour catalogue. `page` is 0-based, as the backend sends it. */
export type TourPage = { items: TourSummary[]; page: number; size: number; totalItems: number; totalPages: number };
