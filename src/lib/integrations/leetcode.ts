import { z } from "zod";
import { fetchJson, UpstreamError, type FetchInit } from "./http.ts";

/**
 * LeetCode integration.
 *
 * LeetCode has no official, documented public API. Its website is powered by a
 * GraphQL endpoint (https://leetcode.com/graphql) that serves *public profile*
 * data without authentication. We use only that public data, request it
 * server-side at most once an hour (ISR) plus once every six hours from
 * GitHub Actions, and validate the response with zod.
 *
 * If the endpoint changes or rate-limits us, validation fails loudly in the sync
 * job and the site keeps serving the last good snapshot (data/leetcode.json).
 * No HTML scraping, no cookies, no login.
 */

export interface LeetCodeData {
  fetchedAt: string;
  username: string;
  ranking: number | null;
  solved: { all: number; easy: number; medium: number; hard: number };
  totals: { all: number; easy: number; medium: number; hard: number };
  /** Accepted submissions ÷ all submissions, as shown on the LeetCode profile (0–100). */
  acceptanceRate: number | null;
  streak: number | null;
  activeDays: number | null;
  /** UTC day (YYYY-MM-DD) → submissions, last ~12 months. */
  calendar: Record<string, number>;
  recent: { title: string; slug: string; timestamp: number }[];
  languages: { name: string; solved: number }[];
}

const diffCount = z.object({ difficulty: z.string(), count: z.number(), submissions: z.number().optional() });

const responseSchema = z.object({
  data: z.object({
    allQuestionsCount: z.array(z.object({ difficulty: z.string(), count: z.number() })),
    matchedUser: z
      .object({
        username: z.string(),
        profile: z.object({ ranking: z.number().nullable().optional() }).nullable().optional(),
        submitStatsGlobal: z.object({ acSubmissionNum: z.array(diffCount) }),
        submitStats: z.object({ totalSubmissionNum: z.array(diffCount) }).nullable().optional(),
        userCalendar: z
          .object({
            streak: z.number().nullable().optional(),
            totalActiveDays: z.number().nullable().optional(),
            submissionCalendar: z.string().nullable().optional(),
          })
          .nullable()
          .optional(),
        languageProblemCount: z
          .array(z.object({ languageName: z.string(), problemsSolved: z.number() }))
          .nullable()
          .optional(),
      })
      .nullable(),
    recentAcSubmissionList: z
      .array(z.object({ title: z.string(), titleSlug: z.string(), timestamp: z.union([z.string(), z.number()]) }))
      .nullable()
      .optional(),
  }),
});

const QUERY = `query portfolioStats($username: String!) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $username) {
    username
    profile { ranking }
    submitStatsGlobal { acSubmissionNum { difficulty count submissions } }
    submitStats { totalSubmissionNum { difficulty count submissions } }
    userCalendar { streak totalActiveDays submissionCalendar }
    languageProblemCount { languageName problemsSolved }
  }
  recentAcSubmissionList(username: $username, limit: 8) { title titleSlug timestamp }
}`;

const pick = (rows: { difficulty: string; count: number }[], d: string) =>
  rows.find((r) => r.difficulty.toLowerCase() === d)?.count ?? 0;

export function parseLeetCode(json: unknown, username: string, now = Date.now()): LeetCodeData {
  const parsed = responseSchema.safeParse(json);
  if (!parsed.success) throw new UpstreamError("LeetCode response did not match the expected schema");
  const { allQuestionsCount, matchedUser, recentAcSubmissionList } = parsed.data.data;
  if (!matchedUser) throw new UpstreamError(`LeetCode user "${username}" not found`);

  const ac = matchedUser.submitStatsGlobal.acSubmissionNum;
  const total = matchedUser.submitStats?.totalSubmissionNum ?? [];
  const acSubs = ac.find((r) => r.difficulty === "All")?.submissions;
  const allSubs = total.find((r) => r.difficulty === "All")?.submissions;
  const acceptanceRate = acSubs != null && allSubs ? Math.round((acSubs / allSubs) * 1000) / 10 : null;

  // Calendar: keep the last 365 days, keyed by UTC date.
  const calendar: Record<string, number> = {};
  const rawCal = matchedUser.userCalendar?.submissionCalendar;
  if (rawCal) {
    try {
      const obj = JSON.parse(rawCal) as Record<string, number>;
      const cutoff = now / 1000 - 366 * 86400;
      for (const [ts, count] of Object.entries(obj)) {
        const t = Number(ts);
        if (Number.isFinite(t) && t >= cutoff && count > 0) {
          calendar[new Date(t * 1000).toISOString().slice(0, 10)] = count;
        }
      }
    } catch {
      /* malformed calendar → omit, keep the rest */
    }
  }

  return {
    fetchedAt: new Date(now).toISOString(),
    username: matchedUser.username,
    ranking: matchedUser.profile?.ranking ?? null,
    solved: { all: pick(ac, "all"), easy: pick(ac, "easy"), medium: pick(ac, "medium"), hard: pick(ac, "hard") },
    totals: {
      all: pick(allQuestionsCount, "all"),
      easy: pick(allQuestionsCount, "easy"),
      medium: pick(allQuestionsCount, "medium"),
      hard: pick(allQuestionsCount, "hard"),
    },
    acceptanceRate,
    streak: matchedUser.userCalendar?.streak ?? null,
    activeDays: matchedUser.userCalendar?.totalActiveDays ?? null,
    calendar,
    recent: (recentAcSubmissionList ?? []).map((r) => ({ title: r.title, slug: r.titleSlug, timestamp: Number(r.timestamp) })),
    languages: (matchedUser.languageProblemCount ?? [])
      .map((l) => ({ name: l.languageName, solved: l.problemsSolved }))
      .sort((a, b) => b.solved - a.solved),
  };
}

export async function fetchLeetCode(username: string, init: FetchInit = {}): Promise<LeetCodeData> {
  const json = await fetchJson("https://leetcode.com/graphql", {
    timeoutMs: 8000,
    next: { revalidate: 3600, tags: ["leetcode"] },
    ...init,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: `https://leetcode.com/u/${username}/`,
      "User-Agent": "tanvi-jaware-portfolio (+https://github.com/Tanvi-1496/tanvi-jaware-portfolio)",
    },
    body: JSON.stringify({ query: QUERY, variables: { username } }),
  });
  return parseLeetCode(json, username);
}
