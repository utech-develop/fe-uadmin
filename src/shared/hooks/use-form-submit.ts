"use client";

import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import { toast } from "sonner";

import { applyFieldErrors } from "@/shared/ui/form/apply-field-errors";

import { useApiErrorMessage } from "./use-api-error-message";

/**
 * Submit handler of a form: runs `action` with valid values, puts the
 * backend's field errors on the fields and shows any other error as a toast.
 * `action` does the success part itself (toast, close, navigate).
 */
export function useFormSubmit<TInput extends FieldValues, TOutput extends FieldValues = TInput>(
  form: UseFormReturn<TInput, unknown, TOutput>,
  action: (values: TOutput) => Promise<unknown>,
) {
  const errorMessage = useApiErrorMessage();
  return form.handleSubmit(async (values) => {
    try {
      await action(values);
    } catch (error) {
      const fields = Object.keys(form.getValues()) as FieldPath<TInput>[];
      if (!applyFieldErrors(error, form.setError, fields)) toast.error(errorMessage(error));
    }
  });
}
