import { json } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Liveness + which optional integrations are configured (booleans only, never values). */
export async function GET() {
  return json({
    status: "ok",
    time: new Date().toISOString(),
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    integrations: {
      githubToken: Boolean(process.env.GITHUB_TOKEN),
      contactEmail: Boolean(process.env.RESEND_API_KEY),
      assistant: Boolean(process.env.GEMINI_API_KEY),
      onDemandRevalidate: Boolean(process.env.REVALIDATE_SECRET),
    },
  });
}
