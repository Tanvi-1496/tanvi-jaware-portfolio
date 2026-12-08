/**
 * Small fetch wrapper shared by the Next.js app and the Node sync script.
 * - hard timeout so a slow upstream can never hang a page render
 * - typed error carrying the HTTP status
 * - `next` options are passed through (ignored outside Next.js)
 */
export class UpstreamError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "UpstreamError";
    this.status = status;
  }
}

export type FetchInit = RequestInit & {
  timeoutMs?: number;
  next?: { revalidate?: number | false; tags?: string[] };
};

export async function fetchJson<T = unknown>(url: string, init: FetchInit = {}): Promise<T> {
  const { timeoutMs = 8000, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...rest, signal: controller.signal });
    if (!res.ok) {
      throw new UpstreamError(`${new URL(url).host} responded ${res.status}`, res.status);
    }
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof UpstreamError) throw err;
    const reason = err instanceof Error && err.name === "AbortError" ? "timed out" : "failed";
    throw new UpstreamError(`${new URL(url).host} request ${reason}`);
  } finally {
    clearTimeout(timer);
  }
}
