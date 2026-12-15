import "server-only";
import type { z } from "zod";
import { getServerEnv } from "@/shared/config/env.server";
import { ApiError } from "./api-error";

export async function backendGet<T>(path: string, schema: z.ZodType<T>, query?: URLSearchParams): Promise<T> {
  const base = getServerEnv().API_BASE_URL;
  if (!base) throw new Error("Missing API_BASE_URL");
  const url = new URL(base.replace(/\/+$/, "") + "/" + path);
  if (query) url.search = query.toString();
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new ApiError({ status: response.status, code: "BACKEND_HTTP", message: response.statusText });
  return schema.parse(await response.json());
}
