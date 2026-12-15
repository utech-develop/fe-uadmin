import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";

import { isApiError } from "@/shared/api/api-error";

/**
 * Puts `ApiError.fieldErrors` from the backend on the matching form fields.
 * Returns true when at least one field got an error, so the caller can skip
 * the generic toast.
 */
export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields: readonly FieldPath<T>[],
): boolean {
  if (!isApiError(error) || !error.hasFieldErrors) return false;
  let applied = false;
  for (const [field, message] of Object.entries(error.fieldErrors)) {
    if ((knownFields as readonly string[]).includes(field)) {
      setError(field as FieldPath<T>, { type: "server", message }, { shouldFocus: !applied });
      applied = true;
    }
  }
  return applied;
}
