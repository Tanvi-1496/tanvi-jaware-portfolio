import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { json } from "@/lib/api";

/**
 * On-demand refresh: `POST /api/revalidate` with `Authorization: Bearer $REVALIDATE_SECRET`.
 * Called by the sync workflow so new repositories show up without waiting for the hourly ISR.
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return json({ error: "Revalidation is not configured" }, { status: 501 });

  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return json({ error: "Unauthorized" }, { status: 401 });

  for (const p of ["/", "/api/github", "/api/leetcode", "/api/activity", "/api/pipeline", "/resume"]) revalidatePath(p);
  return json({ revalidated: true, at: new Date().toISOString() });
}
