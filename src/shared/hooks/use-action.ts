"use client";

import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

import { useApiErrorMessage } from "./use-api-error-message";

/**
 * A change sent to the backend: refreshes the lists under `invalidate` and
 * throws the `ApiError` to the caller. Forms catch it in `useFormSubmit`;
 * buttons use `run`, which shows it as a toast instead.
 */
export function useAction<TInput, TResult>(options: {
  mutationFn: (input: TInput) => Promise<TResult>;
  invalidate: readonly QueryKey[];
  /** Actions with the same scope run one after another, for changes that build on each other's result. */
  scope?: string;
}) {
  const queryClient = useQueryClient();
  const errorMessage = useApiErrorMessage();
  const mutation = useMutation({
    mutationFn: options.mutationFn,
    scope: options.scope ? { id: options.scope } : undefined,
    onSuccess: () => Promise.all(options.invalidate.map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });
  return {
    isPending: mutation.isPending,
    /** Input being sent, to disable only the row it belongs to. */
    variables: mutation.isPending ? mutation.variables : undefined,
    mutate: mutation.mutateAsync,
    /** For buttons and `ConfirmDialog`: toasts the outcome and rethrows, so the dialog stays open on failure. */
    async run(input: TInput, success?: string): Promise<TResult> {
      try {
        const result = await mutation.mutateAsync(input);
        if (success) toast.success(success);
        return result;
      } catch (error) {
        toast.error(errorMessage(error));
        throw error;
      }
    },
  };
}
