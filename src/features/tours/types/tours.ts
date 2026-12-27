import { z } from "zod";

import { type BOOKING_STATUSES, GUIDE_STATUSES } from "@/shared/api/enums";
import { rules, type ValidationT } from "@/shared/utils/validation";

export const TOUR_FILTER_DEFAULTS = { keyword: "", status: "" };
export const TOUR_SORT_FIELDS = ["title", "priceFrom", "nextDeparture"] as const;
export const MAX_TOUR_DAYS = 30;
export const MIN_TOUR_IMAGES = 3;
/** The backend takes 10 MB, the hosting platform about 4.5 MB for a whole request. */
export const MAX_IMAGE_MB = 4;

export function createDepartureSchema(t: ValidationT) {
  return z.object({
    departDate: z.string().min(1, t("required")),
    adultPrice: rules.optionalAmount(t),
    childPrice: rules.optionalAmount(t),
    capacity: rules.int(t, 1, 10_000),
  });
}
export type DepartureInput = z.infer<ReturnType<typeof createDepartureSchema>>;
export const DEPARTURE_DEFAULTS: DepartureInput = {
  departDate: "",
  adultPrice: undefined,
  childPrice: undefined,
  capacity: 29,
};

/** One item per line, each within the backend's 300 characters. */
const lines = (t: ValidationT) =>
  z.string().refine((text) => toLines(text).every((line) => line.length <= 300), t("maxLength", { max: 300 }));
export const toLines = (text: string): string[] =>
  text
    .split("\n")
    .map((line) => line.replace(/^[-•+*]\s*/, "").trim())
    .filter(Boolean);

/** Information, programme, photos and what is included: everything the edit page also changes. */
export function createTourSchema(t: ValidationT) {
  return z
    .object({
      title: rules.requiredText(t, 120).refine((title) => title.length >= 10, t("minLength", { min: 10 })),
      slug: rules.slug(t, 160),
      code: rules.optionalText(t, 20),
      categoryId: rules.requiredSelect(t),
      saleMode: z.enum(["JOIN", "PRIVATE", "BOTH"]),
      minGroupSize: rules.int(t, 2, 500).optional(),
      referencePrice: rules.optionalAmount(t),
      pickup: rules.optionalText(t, 300),
      summary: rules.optionalText(t, 200),
      durationDays: rules.int(t, 1, MAX_TOUR_DAYS),
      durationNights: rules.int(t, 0, MAX_TOUR_DAYS),
      departFrom: rules.requiredText(t, 120),
      transport: rules.optionalText(t, 200),
      description: rules.optionalText(t, 10_000),
      cancelPolicy: rules.requiredText(t, 4000),
      days: z.array(
        z.object({
          title: rules.requiredText(t, 200),
          stops: z.array(z.object({ atTime: z.string().min(1, t("required")), title: rules.requiredText(t, 250) })),
        }),
      ),
      primaryDestinationId: rules.requiredSelect(t),
      otherDestinationIds: z.array(z.string()),
      images: z.array(z.object({ fileId: z.number(), url: z.string(), alt: rules.optionalText(t, 250) })),
      included: lines(t),
      excluded: lines(t),
      departures: z.array(createDepartureSchema(t)),
    })
    .superRefine((v, ctx) => {
      if (v.durationNights > v.durationDays)
        ctx.addIssue({ code: "custom", path: ["durationNights"], message: t("max", { max: v.durationDays }) });
    })
    .refine((v) => v.saleMode === "JOIN" || v.minGroupSize !== undefined, {
      path: ["minGroupSize"],
      message: t("required"),
    });
}
export type TourInput = z.infer<ReturnType<typeof createTourSchema>>;

/** Fields as the form holds them while somebody is typing. */
type TourDraft = {
  days?: { title?: string; stops?: { title?: string }[] }[];
  images?: { fileId?: number }[];
  included?: string;
};
/** The backend refuses a programme that lacks any of these, so a draft keeps it back until all are there. */
export const contentChecks = (input: TourDraft) => ({
  images: (input.images?.length ?? 0) >= MIN_TOUR_IMAGES,
  days:
    Boolean(input.days?.length) &&
    (input.days ?? []).every((day) => day.title?.trim() && day.stops?.some((stop) => stop.title?.trim())),
  included: toLines(input.included ?? "").length > 0,
});
export const isContentReady = (input: TourDraft) => Object.values(contentChecks(input)).every(Boolean);
export const TOUR_DEFAULTS: TourInput = {
  title: "",
  slug: "",
  code: "",
  categoryId: "",
  saleMode: "JOIN",
  minGroupSize: 2,
  referencePrice: undefined,
  pickup: "",
  summary: "",
  durationDays: 1,
  durationNights: 0,
  departFrom: "",
  transport: "",
  description: "",
  cancelPolicy: "",
  days: [{ title: "", stops: [] }],
  primaryDestinationId: "",
  otherDestinationIds: [],
  images: [],
  included: "",
  excluded: "",
  departures: [],
};

export function createLookupSchema(t: ValidationT) {
  return z.object({
    code: rules.requiredText(t, 40).transform((code) => code.toUpperCase()),
    phone: rules.phoneVn(t),
  });
}
export type LookupInput = z.infer<ReturnType<typeof createLookupSchema>>;

export type BookingStatusChange = (typeof BOOKING_STATUSES)[number];

export function createGuideSchema(t: ValidationT) {
  return z.object({
    title: rules.requiredText(t, 250),
    slug: rules.slug(t, 160),
    categoryId: rules.requiredSelect(t),
    destinationId: z.string(),
    summary: rules.optionalText(t, 500),
    content: rules.requiredText(t, 50_000),
    coverUrl: rules.optionalHttpsUrl(t),
    readingMinutes: rules.int(t, 1, 120).optional(),
    status: z.enum(GUIDE_STATUSES),
  });
}
export type GuideInput = z.infer<ReturnType<typeof createGuideSchema>>;
export const GUIDE_DEFAULTS: GuideInput = {
  title: "",
  slug: "",
  categoryId: "",
  destinationId: "",
  summary: "",
  content: "",
  coverUrl: "",
  readingMinutes: undefined,
  status: "DRAFT",
};
