import "server-only";
import { CORRELATION_HEADER, logger } from "./logger";
import type { Page, Resource } from "./types";

/** A failed API call. status 503 means the API could not be reached at all. */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function apiBaseUrl() {
  const url = process.env.API_BASE_URL;
  if (!url) throw new ApiError(503, "API_BASE_URL is not configured.");
  return url.replace(/\/$/, "");
}

type Options = {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  token?: string;
  correlationId?: string;
  /** Seconds to cache for (ISR). Leave out for a fresh request every time. */
  revalidate?: number;
};

export async function api<T>(path: string, { method = "GET", body, token, correlationId, revalidate }: Options = {}): Promise<T> {
  const started = Date.now();
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["content-type"] = "application/json";
  if (token) headers.authorization = `Bearer ${token}`;
  if (correlationId) headers[CORRELATION_HEADER] = correlationId;

  let res: Response;
  try {
    res = await fetch(`${apiBaseUrl()}/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      ...(revalidate === undefined ? { cache: "no-store" as const } : { next: { revalidate } }),
    });
  } catch (err) {
    logger.error({ correlationId, method, path, ms: Date.now() - started, err: String(err) }, "api unreachable");
    throw new ApiError(503, "The equipment service is not responding. Try again in a minute.");
  }

  logger.info({ correlationId, method, path, status: res.status, ms: Date.now() - started }, "api call");
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, json?.error?.message ?? "The equipment service returned an error.");
  return json as T;
}

export const listResources = (query: { page?: number; limit?: number; q?: string }, options?: Options) => {
  const params = new URLSearchParams({ page: String(query.page ?? 1), limit: String(query.limit ?? 6), q: query.q ?? "" });
  return api<Page<Resource>>(`/resources?${params}`, options);
};
