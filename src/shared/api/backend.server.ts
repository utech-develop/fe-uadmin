import "server-only";

import { getServerEnv } from "@/shared/config/env.server";

import { ApiError, type FieldErrors } from "./api-error";

type BackendRequest = {
  method: string;
  /** Path under `API_BASE_URL`, already encoded, without a leading slash. */
  path: string;
  query?: URLSearchParams;
  /** Sent as JSON. */
  body?: unknown;
  form?: FormData;
  headers?: Record<string, string>;
};

/** RFC 9457 problem document, as Spring sends it. */
type Problem = { title?: unknown; detail?: unknown; errors?: unknown };

/** The backend mixes English rule texts with Vietnamese ones; only the latter may be shown as they are. */
const VIETNAMESE = /[À-ỹĐđ]/;
/** Some of its texts were saved with the wrong encoding: "Há»“ sÆ¡" for "Hồ sơ". Those must not be shown. */
const GARBLED = /á[º»]|[ÃÄÆ][\u0080-\u00bf\u2018]/;

export function toApiError(status: number, problem: Problem | null): ApiError {
  const detail = typeof problem?.detail === "string" ? problem.detail : "";
  const fieldErrors: FieldErrors = {};
  if (Array.isArray(problem?.errors)) {
    for (const item of problem.errors as Array<{ field?: unknown; message?: unknown }>) {
      if (typeof item?.field === "string" && typeof item.message === "string") fieldErrors[item.field] = item.message;
    }
  }
  return new ApiError({
    status,
    code: typeof problem?.title === "string" ? problem.title : "BACKEND_HTTP",
    message: detail || `Backend answered ${status}`,
    fieldErrors,
    hasServerMessage: status < 500 && VIETNAMESE.test(detail) && !GARBLED.test(detail),
  });
}

async function send(request: BackendRequest, timeoutMs: number): Promise<Response> {
  const base = getServerEnv().API_BASE_URL;
  if (!base) throw new ApiError({ status: 503, code: "NO_BACKEND", message: "API_BASE_URL is not set" });

  const url = new URL(`${base.replace(/\/+$/, "")}/${request.path}`);
  if (request.query) url.search = request.query.toString();

  try {
    return await fetch(url, {
      method: request.method,
      headers: {
        Accept: "application/json",
        "Accept-Language": "vi",
        ...(request.body === undefined ? {} : { "Content-Type": "application/json" }),
        ...request.headers,
      },
      body: request.form ?? (request.body === undefined ? undefined : JSON.stringify(request.body)),
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new ApiError({ status: 502, code: "BACKEND_UNREACHABLE", message: "The backend did not answer" });
  }
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // An HTML error page or a proxy message: the status says enough.
  }
  if (!response.ok) throw toApiError(response.status, data as Problem | null);
  return data;
}

/** One call to the backend. Every failure becomes an `ApiError`; no answer at all is a 502. */
export async function backendRequest<T = unknown>(request: BackendRequest): Promise<T> {
  return (await readJson(await send(request, request.form ? 60_000 : 15_000))) as T;
}

export type BackendFile = {
  /** A stream from the backend, or the bytes of a sample file. */
  file: ReadableStream<Uint8Array<ArrayBuffer>> | Uint8Array<ArrayBuffer>;
  type: string;
  /** `Content-Disposition` as the backend wrote it, with the file name. */
  disposition: string;
};

/** Like `backendRequest`, for endpoints that answer with a file. */
export async function backendDownload(request: BackendRequest): Promise<BackendFile> {
  const response = await send(request, 60_000);
  if (!response.ok || !response.body) {
    await readJson(response);
    throw toApiError(404, null);
  }
  return {
    file: response.body,
    type: response.headers.get("content-type") ?? "",
    disposition: response.headers.get("content-disposition") ?? "attachment",
  };
}
