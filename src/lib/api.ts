import { NextResponse } from "next/server";

export const CACHE_PUBLIC = "public, s-maxage=3600, stale-while-revalidate=86400";

export function json(data: unknown, init: { status?: number; cache?: string; headers?: Record<string, string> } = {}) {
  return NextResponse.json(data, {
    status: init.status ?? 200,
    headers: { "Cache-Control": init.cache ?? "no-store", ...init.headers },
  });
}

/** Rejects cross-site form posts: the Origin header must match this host. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients; still rate-limited and validated
  try {
    return new URL(origin).host === new URL(req.url).host || new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}
