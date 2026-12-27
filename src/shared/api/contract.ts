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

/** File attached to a verification draft. */
export type VerificationFile = { fileName: string; size: number; fileUrl: string; uploadedAt: string };

/**
 * What the company has filled in to be verified, saved step by step.
 * Proposed: only the mock backend has it (`GET companies/me/verification`).
 */
export type VerificationDraft = {
  companyId: number;
  values: Record<string, string | boolean | undefined>;
  /** Finished parts: legal, contact, about, documents. */
  done: string[];
  files: Partial<Record<"BUSINESS_REG" | "TRAVEL_LICENSE" | "OWNER_ID" | "LOGO", VerificationFile>>;
  /** The owner chose to try the app before verifying. */
  skipped: boolean;
  savedAt: string | null;
  submittedAt: string | null;
  types: string[];
  verifyStatus: string | null;
  verifyNote: string | null;
};

/** One round of asking to be verified: what the company sent, frozen at that time. */
export type VerificationRound = {
  id: number;
  companyId: number;
  roundNo: number;
  /** `DRAFT` until the company sends it. */
  status: "DRAFT" | "SUBMITTED" | "APPROVED" | "REJECTED";
  currentStep: number;
  /** JSON text of the form, in the shape the form had when it was saved. */
  snapshotJson: string | null;
};

/** Paper of the latest round. */
export type VerificationDocument = {
  fileId: number;
  fileName: string;
  kind: string;
  docNo: string | null;
  status: string;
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

export type SaleOverview = {
  status: "pending" | "active" | null;
  company: string | null;
  referral: string;
  tours: { title: string; slug: string; date: string; available: number }[];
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
  /** Proposed: code of the group made from this departure. */
  eventCode?: string | null;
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

/*
 * Proposed shapes, answered only by the mock backend until the real one has
 * them (docs/api/backend-contract.md, "API đề xuất").
 */

/** A tour of the caller's company in any status, with how it is sold. */
export type CompanyTour = TourSummary & {
  code: string | null;
  /** JOIN: scheduled departures; PRIVATE: quotes for private groups only; BOTH. */
  pickup?: string | null;
  description?: string | null;
  saleMode: string;
  minGroupSize: number | null;
  referencePrice: number | null;
  summary: string | null;
  transport: string | null;
  updatedAt: string | null;
  destinationNames: string[];
  imageCount: number;
  coverImage: string | null;
};

export type CompanyTourDetail = Omit<TourDetail, "tour"> & { tour: CompanyTour };

/** A booking of the company with the tour and departure it is for. */
export type CompanyBooking = Booking & {
  departDate: string | null;
  tourTitle: string | null;
  tourCode: string | null;
  tourSlug: string | null;
  note: string | null;
  cancelReason: string | null;
  ticketedAt: string | null;
  eventCode: string | null;
};

/** One price sent to a private group. Sending again makes the next version and replaces this one. */
export type Quotation = {
  id: number;
  requestId: number;
  versionNo: number;
  /** PER_PAX or TOTAL. */
  priceMode: string;
  adultPrice: number | null;
  childPrice: number | null;
  /** For the whole group, in both modes. */
  totalAmount: number;
  depositPercent: number;
  departDate: string;
  validUntil: string;
  adjustments: string | null;
  /** SENT, SUPERSEDED, ACCEPTED. */
  status: string;
  sentAt: string;
  sentBy: number | null;
};

/** A private group asking for a price on one tour. */
export type QuoteRequest = {
  id: number;
  code: string;
  tourId: number;
  companyId: number;
  contactName: string;
  contactPhone: string;
  contactEmail: string | null;
  groupName: string | null;
  needVat: boolean;
  adults: number;
  children: number;
  desiredDate: string;
  flexDays: number;
  pickup: string | null;
  budgetPerPax: number | null;
  note: string | null;
  /** NEW, QUOTED, ACCEPTED, DEPOSITED, DONE, LOST. */
  status: string;
  createdAt: string;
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

/** A file the backend stored. Its content is read from the endpoint it was sent to, by `id`. */
export type StoredFile = {
  id: number;
  companyId: number;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  purpose: string;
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

/*
 * System administration and the caller's own profile. Proposed: only the mock
 * backend answers these (`admin/*`, `users/me`; docs/api/backend-contract.md).
 */

/** A company as administrators manage it. Its own profile stays in `Company`. */
export type AdminOrganization = {
  id: number;
  name: string;
  taxCode: string | null;
  logoUrl: string | null;
  verifyStatus: string | null;
  /** ACTIVE or LOCKED, apart from verification. */
  status: string;
  lockReason: string | null;
  smsQuota: number;
  smsUsed: number;
  createdAt: string | null;
  ownerId: number | null;
  ownerName: string | null;
  ownerPhone: string | null;
  members: number;
  events: number;
};

export type AdminAccount = {
  id: number;
  fullName: string;
  phone: string | null;
  email: string | null;
  accountType: string;
  companyId: number | null;
  companyName: string | null;
  orgRole: string | null;
  status: string;
  lockReason: string | null;
  /** Events of a personal account; null for the other types. */
  events: number | null;
  createdAt: string | null;
  lastLoginAt: string | null;
};

export type AdminEvent = {
  id: number;
  code: string;
  name: string;
  startAt: string | null;
  endAt: string | null;
  status: string;
  participants: number;
  companyId: number | null;
  ownerUserId: number | null;
  /** Company, or the person for a personal account. */
  ownerName: string | null;
};

export type AuditEntry = {
  id: number;
  at: string;
  /** Null when the system did it by itself. */
  actorId: number | null;
  actorName: string | null;
  kind: string;
  action: string;
  detail: string | null;
};

export type AdminAccountDetail = AdminAccount & {
  /** The caller's own account, which nobody may lock or demote by themselves. */
  isSelf: boolean;
  ownEvents: AdminEvent[];
  activity: AuditEntry[];
};

export type SystemOverview = {
  organizations: { total: number; active: number; pending: number };
  accounts: { personal: number; members: number };
  events: { open: number; live: number; checkInsToday: number };
  sms: { used: number; quota: number };
  pendingOrganizations: { id: number; name: string; taxCode: string | null; createdAt: string | null }[];
  /** Phones that may not sign in for a while after too many wrong codes. */
  loginLocks: { phone: string; lockedAt: string; attempts: number }[];
  recentActivity: AuditEntry[];
};

/** One stored setting. `value` is JSON text: `"VIETTEL"`, `5`, `true`. */
export type SystemSetting = {
  id: number;
  key: string;
  value: string;
  settingGroup: "GENERAL" | "QUOTA" | "SMS" | "BOOKING" | "EXPLORE";
  isPublic: boolean;
};

/** A message to one account. The list holds every channel; the bell shows those of the app. */
export type AppNotification = {
  id: number;
  channel: "APP" | "PUSH" | "SMS" | "EMAIL";
  category: "BOOKING" | "EVENT" | "REMINDER" | "HR" | "BILLING" | "SYSTEM";
  title: string | null;
  body: string;
  linkUrl: string | null;
  createdAt: string;
  readAt: string | null;
};

export type UserProfile = {
  id: number;
  fullName: string;
  phone: string | null;
  email: string | null;
  accountType: string;
  orgRole: string | null;
  companyName: string | null;
  createdAt: string | null;
};

/** `developmentCode` comes from the mock backend only, in place of the SMS. */
export type PhoneChallenge = { expiresInSeconds: number; developmentCode?: string | null };
