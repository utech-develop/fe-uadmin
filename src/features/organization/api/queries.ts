"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import type { Company } from "@/shared/api/contract";
import {
  companyKeys,
  toVerificationDraft,
  trialKey,
  verificationKey,
  type VerificationDraft,
  type VerificationFileKind,
} from "@/shared/data/company";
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
/** Only verified companies have a page on the public site. */
export const usePublicToursOf = (company: Company) =>
  useQuery({
    queryKey: keyOf(company.id, "public-tours"),
    queryFn: () => organizationApi.publicTours(company),
    enabled: company.verifyStatus === "VERIFIED",
  });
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
/** A payment changes the plan, the messages left and the invoices: loads them again once the money has arrived. */
export function useReloadWhenPaid(isPaid: boolean) {
  const client = useQueryClient();
  useEffect(() => {
    if (isPaid) void client.invalidateQueries({ queryKey: companyKeys.all });
  }, [client, isPaid]);
}
export const useInvoicesQuery = (company: CompanyRef, enabled = true) =>
  useQuery({ queryKey: keyOf(company, "invoices"), queryFn: () => organizationApi.invoices(company), enabled });
export const usePlansQuery = () =>
  useQuery({ queryKey: [...companyKeys.all, "plans"], queryFn: organizationApi.plans, staleTime: 5 * 60_000 });

export { useVerificationQuery } from "@/shared/data/company";
/** Change to the draft of the caller's company; `file: null` takes that paper out. */
export type VerificationChange = {
  values?: Record<string, unknown>;
  /** Part that is finished with this save. */
  step?: string;
  skipped?: boolean;
  kind?: VerificationFileKind;
  file?: File | null;
};
export function useSaveVerification() {
  const queryClient = useQueryClient();
  return useAction({
    invalidate: [verificationKey],
    // The backend replaces the whole form, so each save has to start from the result of the one before.
    scope: "verification",
    async mutationFn({ values, step, skipped, kind, file }: VerificationChange) {
      const stored = file ? await organizationApi.uploadVerificationFile(file) : null;
      const draft = queryClient.getQueryData<VerificationDraft>(verificationKey) ?? toVerificationDraft(null);
      const files = { ...draft.files };
      if (kind && file === null) delete files[kind];
      if (kind && stored) files[kind] = { fileId: stored.id, fileName: stored.fileName, size: stored.sizeBytes };
      const done = kind && file === null ? draft.done.filter((part) => part !== "documents") : draft.done;
      const next: VerificationDraft = {
        values: { ...draft.values, ...values },
        done: step && !done.includes(step) ? [...done, step] : done,
        files,
        skipped: skipped ?? draft.skipped,
        savedAt: new Date().toISOString(),
        submittedAt: null,
      };
      await organizationApi.saveVerification(next);
      queryClient.setQueryData(verificationKey, next);
    },
  });
}
/** Opens the rest of the app to a company whose form is waiting for review, until the page is reloaded. */
export function useStartTrial() {
  const queryClient = useQueryClient();
  return () => queryClient.setQueryData(trialKey, true);
}
export const useSubmitVerification = () =>
  useAction({
    invalidate,
    scope: "verification",
    mutationFn: (draft: VerificationDraft) =>
      organizationApi.submitVerification({ ...draft, submittedAt: new Date().toISOString() }),
  });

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
