"use client";

import { api } from "@/shared/api/client";
import type { PhoneChallenge, UserProfile } from "@/shared/api/contract";
import { profileKey, systemKeys } from "@/shared/data/system";
import { useAction } from "@/shared/hooks/use-action";

// An administrator also sees their own account in the account list and the log.
const invalidate = [profileKey, systemKeys.all];

/** Proposed endpoints: only the mock backend answers them yet (docs/api/backend-contract.md). */
export const useSaveName = () =>
  useAction({ invalidate, mutationFn: (fullName: string) => api.patch<UserProfile>("users/me", { fullName }) });
export const useRequestPhoneCode = () =>
  useAction({ invalidate: [], mutationFn: (phone: string) => api.post<PhoneChallenge>("users/me/phone", { phone }) });
export const useConfirmPhone = () =>
  useAction({
    invalidate,
    mutationFn: (code: string) => api.post<UserProfile>("users/me/phone/confirmation", { code }),
  });
