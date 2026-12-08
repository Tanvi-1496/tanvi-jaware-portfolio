import { getGitHub } from "@/lib/data";
import { CACHE_PUBLIC, json } from "@/lib/api";

export const revalidate = 3600;

/** Public GitHub data: public repositories, recent public activity, contribution calendar. */
export async function GET() {
  const { data, source } = await getGitHub();
  return json({ source, ...data }, { cache: CACHE_PUBLIC });
}
