import { assistantSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { json, sameOrigin } from "@/lib/api";
import { assistantContext, SYSTEM_PROMPT } from "@/lib/assistant";
import { getLeetCode } from "@/lib/data";

export const dynamic = "force-dynamic";

/** "Ask my portfolio": Gemini answers questions grounded only in portfolio content. */
export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return json({ error: "Assistant is not enabled" }, { status: 501 });
  if (!sameOrigin(req)) return json({ error: "Forbidden" }, { status: 403 });

  const rl = rateLimit(`assistant:${clientIp(req.headers)}`, 8, 10 * 60_000);
  if (!rl.ok) return json({ error: "You've asked a lot of questions. Please try again in a few minutes." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });

  const parsed = assistantSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Please ask a question between 2 and 500 characters." }, { status: 422 });

  const lc = await getLeetCode();
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `${SYSTEM_PROMPT}\n\nCONTEXT:\n${assistantContext({ leetcodeSolved: lc.data.solved.all })}` }] },
        contents: [{ role: "user", parts: [{ text: parsed.data.question }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 400 },
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      console.error(`[assistant] Gemini responded ${res.status}`);
      return json({ error: "The assistant is unavailable right now." }, { status: 502 });
    }
    const data = await res.json();
    const answer: string = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("").trim() ?? "";
    return json({ answer: answer || "Sorry, I couldn't find an answer to that. Feel free to contact Tanvi directly." });
  } catch {
    return json({ error: "The assistant is unavailable right now." }, { status: 502 });
  }
}
