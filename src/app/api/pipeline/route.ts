import { getPipeline } from "@/lib/data";
import { CACHE_PUBLIC, json } from "@/lib/api";

export const revalidate = 3600;

/** This portfolio's own CI/CD: recent GitHub Actions runs (metadata only). */
export async function GET() {
  const { data, source } = await getPipeline();
  return json({ source, ...data }, { cache: CACHE_PUBLIC });
}
