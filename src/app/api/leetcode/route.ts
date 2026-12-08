import { getLeetCode } from "@/lib/data";
import { CACHE_PUBLIC, json } from "@/lib/api";

export const revalidate = 3600;

export async function GET() {
  const { data, source } = await getLeetCode();
  return json({ source, ...data }, { cache: CACHE_PUBLIC });
}
