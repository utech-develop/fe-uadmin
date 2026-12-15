export type FieldErrors = Record<string, string>;

/**
 * The only error shape the UI deals with. The data functions in each
 * feature's `api/` throw it with an HTTP-like `status`, so the error handling
 * stays the same when a real backend replaces the mock data.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: FieldErrors;
  /** False when there is no user-facing message: show a translated text for `status` instead. */
  readonly hasServerMessage: boolean;

  constructor(params: {
    status: number;
    code: string;
    message: string;
    fieldErrors?: FieldErrors;
    hasServerMessage?: boolean;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors ?? {};
    this.hasServerMessage = params.hasServerMessage ?? false;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }

  get isNotFound() {
    return this.status === 404;
  }

  get hasFieldErrors() {
    return Object.keys(this.fieldErrors).length > 0;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
