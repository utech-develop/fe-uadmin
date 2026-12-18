import { api } from "@/shared/api/client";
import type {
  Checkout,
  Company,
  CompanyDocument,
  Employee,
  IdResponse,
  Invoice,
  Payment,
  Plan,
  Subscription,
} from "@/shared/api/contract";
import type { BillingCycle, PaymentMethod } from "@/shared/api/enums";

import type { CompanyRef, DocumentInput, InvoiceInput, ProfileInput, SettingInput } from "../types/organization";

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
  verify: (company: number, { approved, note }: { approved: boolean; note: string }) =>
    api.patch<IdResponse>(`companies/${company}/verification`, { approved, note: note || null }),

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
