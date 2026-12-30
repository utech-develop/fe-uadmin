"use client";

import { useQuery } from "@tanstack/react-query";

import { systemKeys } from "@/shared/data/system";
import { useAction } from "@/shared/hooks/use-action";

import type { AccountInput, NoticeInput } from "../types/system";
import { systemApi, type AccountStatusInput, type NotificationTarget, type SettingChange } from "./system-api";

const invalidate = [systemKeys.all];

export const useOverviewQuery = () => useQuery({ queryKey: systemKeys.overview, queryFn: systemApi.overview });
export const useAccountsQuery = () => useQuery({ queryKey: systemKeys.accounts, queryFn: systemApi.accounts });
export const useAccountQuery = (id: number) =>
  useQuery({ queryKey: systemKeys.account(id), queryFn: () => systemApi.account(id) });
export const useAuditLogQuery = () => useQuery({ queryKey: systemKeys.auditLog, queryFn: systemApi.auditLog });
export const useSystemRolesQuery = () => useQuery({ queryKey: [...systemKeys.all, "roles"], queryFn: systemApi.roles });
export const useSystemPermissionsQuery = () =>
  useQuery({ queryKey: [...systemKeys.all, "permissions"], queryFn: systemApi.permissions });
export const useSystemSettingsQuery = () => useQuery({ queryKey: systemKeys.settings, queryFn: systemApi.settings });

export const useAddAccount = () =>
  useAction({ invalidate, mutationFn: (values: AccountInput) => systemApi.addAccount(values) });
export const useSetAccountStatus = (id: number) =>
  useAction({ invalidate, mutationFn: (input: AccountStatusInput) => systemApi.setAccountStatus(id, input) });
export const useSetAccountType = (id: number) =>
  useAction({ invalidate, mutationFn: (type: "ADMIN" | "PERSONAL") => systemApi.setAccountType(id, type) });
export const useResendInvitation = (id: number) =>
  useAction({ invalidate, mutationFn: () => systemApi.resendInvitation(id) });
export const useSendNotification = () =>
  useAction({ invalidate, mutationFn: (input: NotificationTarget & NoticeInput) => systemApi.notify(input) });
/** A search that runs when asked, so a mutation without anything to refresh. */
export const useFindEvent = () => useAction({ invalidate: [], mutationFn: systemApi.eventByCode });
export const useSaveSettings = () =>
  useAction({ invalidate, mutationFn: (settings: SettingChange[]) => systemApi.saveSettings(settings) });
export const useSendSystemNotification = () => useAction({ invalidate, mutationFn: systemApi.sendNotification });
