import { isApiError } from "@/shared/api/api-error";
import { api } from "@/shared/api/client";
import type {
  AdminOrganization,
  Checkout,
  Company,
  CompanyDocument,
  Employee,
  IdResponse,
  Invoice,
  Payment,
  Plan,
  Subscription,
  StoredFile,
  TourSummary,
  TravelCompanyProfile,
  VerificationDocument,
  VerificationRound,
} from "@/shared/api/contract";
import { toSnapshot, type VerificationDraft } from "@/shared/data/company";
import type { BillingCycle, PaymentMethod } from "@/shared/api/enums";

import type {
  CompanyRef,
  DocumentInput,
  InvoiceInput,
  OrganizationInput,
  ProfileInput,
  SettingInput,
} from "../types/organization";

export type OrderInput = { method: PaymentMethod } & (
  | { planId: number; cycle: BillingCycle; smsQty?: undefined }
  | { smsQty: number; planId?: undefined; cycle?: undefined }
);

export const organizationApi = {
  company: (company: CompanyRef) => api.get<Company>(`companies/${company}`),
  saveProfile: ({ name, slug, hotline, ...optional }: ProfileInput) =>
    api.put<IdResponse>("companies/me", {
      ...{ name, slug, hotline },
      // Empty text is "not given" for the backend, which checks the format of anything else.
      ...Object.fromEntries(Object.entries(optional).map(([key, value]) => [key, value || null])),
    }),

  documents: (company: CompanyRef) => api.getAll<CompanyDocument>(`companies/${company}/documents`),
  addDocument: (values: DocumentInput) =>
    api.post<IdResponse>("companies/me/documents", { ...values, expiryDate: values.expiryDate || null }),
  /**
   * Tours of a company on the public site; null when it has no page there. The
   * page is found by slug, so one that belongs to another company does not count.
   */
  publicTours: ({ id, slug }: Pick<Company, "id" | "slug">): Promise<TourSummary[] | null> =>
    api.get<TravelCompanyProfile>(`travel-companies/${encodeURIComponent(slug)}`).then(
      (profile) => (profile.id === id ? profile.tours : null),
      (error: unknown) => {
        if (isApiError(error) && error.status === 404) return null;
        throw error;
      },
    ),
  /** Latest round of a company, or null when it never started one. */
  verificationRound: (company: number) =>
    api.get<VerificationRound>(`companies/${company}/verification`).catch((error: unknown) => {
      if (isApiError(error) && (error.status === 404 || error.status === 422)) return null;
      throw error;
    }),
  verificationDocuments: (company: number) =>
    api.get<VerificationDocument[]>(`companies/${company}/verification/documents`),
  verificationFileUrl: (company: number, file: number) =>
    api.fileUrl(`companies/${company}/verification/documents/${file}`),
  /** Decides on the round that was sent, or on papers added by link when there is no round. */
  verify: (company: number, { approved, note, isRound }: { approved: boolean; note: string; isRound: boolean }) =>
    api.patch<unknown>(`companies/${company}/verification${isRound ? "/review" : ""}`, {
      approved,
      note: note || null,
    }),

  /** Every save sends the whole form; the backend starts a new round when the last one was turned down. */
  saveVerification: (draft: VerificationDraft) =>
    api.put<VerificationRound>("companies/me/verification/draft", {
      currentStep: Math.min(draft.done.length + 1, 5),
      snapshot: toSnapshot(draft),
    }),
  uploadVerificationFile: (file: File) => api.upload<StoredFile>("companies/me/verification/documents", file),
  /** Only a draft can be sent, so this saves one first: after a refusal there is none yet. */
  async submitVerification(draft: VerificationDraft) {
    await organizationApi.saveVerification(draft);
    return api.post<VerificationRound>("companies/me/verification/submit", {
      snapshot: toSnapshot(draft),
      confirmed: true,
      documents: Object.entries(draft.files).map(([kind, { fileId }]) => ({ kind, fileId, docNo: null })),
    });
  },

  // Proposed administration endpoints; backend support is tracked in docs/api/backend-contract.md.
  adminState: (company: number) => api.get<AdminOrganization>(`admin/organizations/${company}`),
  addOrganization: ({ email, address, ...values }: OrganizationInput) =>
    api.post<IdResponse>("admin/organizations", { ...values, email: email || null, address: address || null }),
  setStatus: (company: number, body: { status: "ACTIVE" | "LOCKED"; reason?: string }) =>
    api.patch<IdResponse>(`admin/organizations/${company}/status`, body),
  setSmsQuota: (company: number, smsQuota: number) =>
    api.patch<IdResponse>(`admin/organizations/${company}/sms-quota`, { smsQuota }),

  /** Adds an entry, or renames the one with the same kind and code. */
  saveSetting: (values: SettingInput) => api.put<IdResponse>("companies/me/settings", values),

  employees: (company: CompanyRef) => api.getAll<Employee>(`companies/${company}/employees`),
  subscription: (company: CompanyRef) => api.get<Subscription>(`companies/${company}/subscription`),
  plans: () => api.getAll<Plan>("companies/plans"),
  order: (input: OrderInput) => api.post<Checkout>("companies/me/orders", input),
  payments: (company: CompanyRef) => api.getAll<Payment>(`companies/${company}/payments`),
  invoices: (company: CompanyRef) => api.getAll<Invoice>(`companies/${company}/invoices`),
  settle: (company: number, { orderId, ...body }: { orderId: number; transactionId: string; amount: number }) =>
    api.post<IdResponse>(`companies/${company}/orders/${orderId}/settlement`, body),
  issueInvoice: (company: number, invoice: number, values: InvoiceInput) =>
    api.patch<IdResponse>(`companies/${company}/invoices/${invoice}`, values),
};
