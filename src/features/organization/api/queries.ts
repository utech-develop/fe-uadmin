"use client";

import { useQuery } from "@tanstack/react-query";

import { verificationKey } from "@/shared/data/company";
import { companyKeys } from "@/shared/data/company";
import { systemKeys } from "@/shared/data/system";
import { useAction } from "@/shared/hooks/use-action";

import type {
  CompanyRef,
  DocumentInput,
  InvoiceInput,
  OrganizationInput,
  ProfileInput,
  SettingInput,
} from "../types/organization";
import { organizationApi, type OrderInput } from "./organization-api";

const keyOf = (company: CompanyRef, part: string) => [...companyKeys.all, "of", company, part] as const;
/** Everything about companies: a change can show up in the sidebar, the limits and the lists. */
const invalidate = [companyKeys.all];
/** What administrators change also shows in the system overview, the account list and the log. */
const invalidateSystem = [companyKeys.all, systemKeys.all];

export const useCompanyOf = (company: CompanyRef) =>
  useQuery({ queryKey: keyOf(company, "profile"), queryFn: () => organizationApi.company(company) });
export const useDocumentsQuery = (company: CompanyRef) =>
  useQuery({ queryKey: keyOf(company, "documents"), queryFn: () => organizationApi.documents(company) });
export const useEmployeesOf = (company: CompanyRef) =>
  useQuery({ queryKey: keyOf(company, "employees"), queryFn: () => organizationApi.employees(company) });
export const useSubscriptionOf = (company: CompanyRef) =>
  useQuery({ queryKey: keyOf(company, "subscription"), queryFn: () => organizationApi.subscription(company) });
/** `watch` re-reads often, while somebody is paying. */
export const usePaymentsQuery = (company: CompanyRef, { watch = false, enabled = true } = {}) =>
  useQuery({
    queryKey: keyOf(company, "payments"),
    queryFn: () => organizationApi.payments(company),
    refetchInterval: watch ? 5_000 : false,
    enabled,
  });
export const useInvoicesQuery = (company: CompanyRef, enabled = true) =>
  useQuery({ queryKey: keyOf(company, "invoices"), queryFn: () => organizationApi.invoices(company), enabled });
export const usePlansQuery = () =>
  useQuery({ queryKey: [...companyKeys.all, "plans"], queryFn: organizationApi.plans, staleTime: 5 * 60_000 });

export { useVerificationQuery } from "@/shared/data/company";
export const useSaveVerification = () =>
  useAction({
    invalidate: [verificationKey],
    mutationFn: (body: Parameters<typeof organizationApi.saveVerification>[0]) =>
      organizationApi.saveVerification(body),
  });
export const useVerificationFile = () =>
  useAction({
    invalidate: [verificationKey],
    mutationFn: ({ kind, file }: { kind: string; file: File | null }) =>
      file ? organizationApi.uploadVerificationFile(kind, file) : organizationApi.removeVerificationFile(kind),
  });
export const useSubmitVerification = () =>
  useAction({ invalidate, mutationFn: () => organizationApi.submitVerification() });

export const useSaveProfile = () =>
  useAction({ invalidate, mutationFn: (values: ProfileInput) => organizationApi.saveProfile(values) });
export const useAddDocument = () =>
  useAction({ invalidate, mutationFn: (values: DocumentInput) => organizationApi.addDocument(values) });
export const useSaveSetting = () =>
  useAction({ invalidate, mutationFn: (values: SettingInput) => organizationApi.saveSetting(values) });
export const useOrder = () =>
  useAction({ invalidate, mutationFn: (input: OrderInput) => organizationApi.order(input) });

export const useVerificationRound = (company: number) =>
  useQuery({
    queryKey: keyOf(company, "verification-round"),
    queryFn: () => organizationApi.verificationRound(company),
  });
export const useVerificationDocuments = (company: number) =>
  useQuery({
    queryKey: keyOf(company, "verification-documents"),
    queryFn: () => organizationApi.verificationDocuments(company),
  });
export const useVerifyCompany = (company: number) =>
  useAction({
    invalidate: invalidateSystem,
    mutationFn: (input: Parameters<typeof organizationApi.verify>[1]) => organizationApi.verify(company, input),
  });

/** Locking and quota of a company. The error is a 404 while the backend has no such endpoint. */
export const useAdminStateQuery = (company: number) =>
  useQuery({ queryKey: systemKeys.organization(company), queryFn: () => organizationApi.adminState(company) });
export const useAddOrganization = () =>
  useAction({
    invalidate: invalidateSystem,
    mutationFn: (values: OrganizationInput) => organizationApi.addOrganization(values),
  });
export const useSetOrganizationStatus = (company: number) =>
  useAction({
    invalidate: invalidateSystem,
    mutationFn: (input: { status: "ACTIVE" | "LOCKED"; reason?: string }) => organizationApi.setStatus(company, input),
  });
export const useSetSmsQuota = (company: number) =>
  useAction({
    invalidate: invalidateSystem,
    mutationFn: (smsQuota: number) => organizationApi.setSmsQuota(company, smsQuota),
  });

export const useSettleOrder = (company: number) =>
  useAction({
    invalidate,
    mutationFn: (input: { orderId: number; transactionId: string; amount: number }) =>
      organizationApi.settle(company, input),
  });
export const useIssueInvoice = (company: number) =>
  useAction({
    invalidate,
    mutationFn: (input: { id: number; values: InvoiceInput }) =>
      organizationApi.issueInvoice(company, input.id, input.values),
  });
