import { redirectToLogin } from "@/shared/auth/client-session";

import { ApiError, type FieldErrors } from "./api-error";
import { recordSampleData, SAMPLE_DATA_HEADER } from "./sample-data";

type QueryValue = string | number | boolean | null | undefined;
export type ApiQuery = Record<string, QueryValue>;

type ErrorBody = { code?: string; message?: string; fieldErrors?: FieldErrors; hasServerMessage?: boolean };

/** Long enough for another request to store the session it is renewing. */
const RENEWAL_WAIT_MS = 1_000;

const PAGE_SIZE = 100;
const MAX_PAGES = 50;

async function request<T>(method: string, path: string, options: { query?: ApiQuery; body?: unknown } = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  }
  const isForm = options.body instanceof FormData;
  const send = async () => {
    try {
      return await fetch(`/api/bff/${path}${search.size ? `?${search}` : ""}`, {
        method,
        headers: options.body === undefined || isForm ? undefined : { "Content-Type": "application/json" },
        body: isForm
          ? (options.body as FormData)
          : options.body === undefined
            ? undefined
            : JSON.stringify(options.body),
      });
    } catch {
      throw new ApiError({ status: 0, code: "NETWORK", message: "Network error" });
    }
  };
  let response = await send();
  if (response.status === 401) {
    // A refresh token works once, so of several requests sent after a long pause only one can renew the session.
    // The others were refused before doing anything and go again with the cookie the first one stored.
    await new Promise((resolve) => setTimeout(resolve, RENEWAL_WAIT_MS));
    response = await send();
  }
  const data: unknown = await response.json().catch(() => null);
  if (response.ok) {
    if (method === "GET") recordSampleData(path, response.headers.has(SAMPLE_DATA_HEADER));
    return data as T;
  }
  if (response.status === 401) redirectToLogin();
  const error = (data ?? {}) as ErrorBody;
  throw new ApiError({
    status: response.status,
    code: error.code ?? "HTTP",
    message: error.message ?? response.statusText,
    fieldErrors: error.fieldErrors,
    hasServerMessage: error.hasServerMessage,
  });
}

/**
 * The only way the browser talks to the backend. Paths are those of the
 * backend, with `companies/me` for the caller's own company; `bff-rules.ts`
 * lists what is allowed. Throws `ApiError`.
 */
export const api = {
  get: <T>(path: string, query?: ApiQuery) => request<T>("GET", path, { query }),
  post: <T>(path: string, body: unknown = {}) => request<T>("POST", path, { body }),
  put: <T>(path: string, body: unknown) => request<T>("PUT", path, { body }),
  patch: <T>(path: string, body: unknown = {}, query?: ApiQuery) => request<T>("PATCH", path, { body, query }),
  delete: <T>(path: string) => request<T>("DELETE", path),
  upload: <T>(path: string, file: File) => {
    const form = new FormData();
    form.set("file", file);
    return request<T>("POST", path, { body: form });
  },
  /** Address of a file for a link that opens a new tab. */
  fileUrl: (path: string) => `/api/bff/${path}`,
  /** Organisation lists come in pages of at most 100 without a total: read until a short page. */
  async getAll<T>(path: string, query?: ApiQuery): Promise<T[]> {
    const rows: T[] = [];
    for (let page = 0; page < MAX_PAGES; page += 1) {
      const part = await request<T[]>("GET", path, { query: { ...query, page, size: PAGE_SIZE } });
      rows.push(...part);
      if (part.length < PAGE_SIZE) break;
    }
    return rows;
  },
};
