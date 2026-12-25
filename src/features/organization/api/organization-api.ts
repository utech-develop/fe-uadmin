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
  VerificationDocument,
  VerificationDraft,
  VerificationRound,
} from "@/shared/api/contract";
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

  // Proposed verification draft: only the mock backend answers these yet.
  saveVerification: (body: { values?: Record<string, unknown>; step?: string; skipped?: boolean }) =>
    api.put<VerificationDraft>("companies/me/verification", body),
  uploadVerificationFile: (kind: string, file: File) =>
    api.upload<VerificationDraft>(`companies/me/verification/files/${kind}`, file),
  removeVerificationFile: (kind: string) => api.delete<VerificationDraft>(`companies/me/verification/files/${kind}`),
  submitVerification: () => api.post<VerificationDraft>("companies/me/verification", { confirmed: true }),

  // Proposed administration of companies: only the mock backend answers these yet.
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
